// @vitest-environment node
import { Transformer } from "@napi-rs/image";
import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDevThumbnailMiddleware } from "./devThumbnail.ts";
import { loadDevThumbnail } from "./loadDevThumbnail.ts";

const makeImage = (width: number, height: number) =>
  Transformer.fromRgbaPixels(Buffer.alloc(width * height * 4, 255), width, height).png();

const mockSourceImage = (image: Buffer) =>
  vi.mocked(fetch).mockResolvedValueOnce(new Response(Uint8Array.from(image)));

const defaultOptions = "width=240,height=240,fit=contain,format=webp,quality=80";

describe("開発用サムネイル配信", () => {
  const address = "127.0.0.1";
  const port = 5173;
  const origin = `http://${address}:${port}`;
  const middleware = createDevThumbnailMiddleware();

  beforeEach(() => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 404 }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const expectSourceRequests = (...paths: string[]) => {
    const requests = vi.mocked(fetch).mock.calls.map(([url]) => url);
    expect(requests).toEqual(paths.map((path) => new URL(path, origin)));
  };

  const requestPath = async (path: string, prepareResponse?: (res: ServerResponse) => void) => {
    const socket = Object.defineProperties(new Socket(), {
      localAddress: { value: address },
      localPort: { value: port },
    });
    const req = new IncomingMessage(socket);
    req.url = path;
    req.headers.host = `${address}:${port}`;
    const res = new ServerResponse(req);
    const end = vi.spyOn(res, "end");
    const next = vi.fn();

    await new Promise<void>((resolve) => {
      end.mockImplementation(() => {
        resolve();
        return res;
      });
      next.mockImplementation(() => resolve());
      prepareResponse?.(res);

      middleware(req, res, next);
    });

    return {
      status: res.statusCode,
      headers: res.getHeaders(),
      next,
      image() {
        const body = end.mock.calls[0]?.[0];
        if (!Buffer.isBuffer(body)) {
          throw new Error("Expected an image response body");
        }
        return body;
      },
    };
  };

  const request = (src = "image.png", options = defaultOptions) =>
    requestPath(`/cdn-cgi/image/${options}/${src}`);

  it.each([
    [800, 400, 240, 240, 240, 120],
    [400, 800, 480, 480, 240, 480],
    [800, 400, 720, 720, 720, 360],
    [40, 20, 240, 240, 240, 120],
    [800, 400, 300, 100, 200, 100],
  ])(
    "%i×%i の画像を %i×%i の枠に収める",
    async (width, height, targetWidth, targetHeight, expectedWidth, expectedHeight) => {
      mockSourceImage(await makeImage(width, height));
      const response = await request(
        "image.png",
        `width=${targetWidth},height=${targetHeight},fit=contain,format=webp,quality=80`,
      );
      expect(response.status).toBe(200);
      expect(response.headers["content-type"]).toBe("image/webp");
      expect(response.headers["cache-control"]).toBe("no-store");
      expect(response.next).not.toHaveBeenCalled();
      const output = response.image();
      expect(output.subarray(8, 12).toString()).toBe("WEBP");
      expect(await new Transformer(output).metadata()).toMatchObject({
        width: expectedWidth,
        height: expectedHeight,
      });
      expectSourceRequests("/image.png");
    },
  );

  it("オプションの順番に依存しない", async () => {
    mockSourceImage(await makeImage(800, 400));
    expect(
      (await request("image.png", "quality=80,format=webp,height=240,fit=contain,width=240"))
        .status,
    ).toBe(200);
  });

  it.each(["image.png", "/image.png", "absolute"])(
    "元画像 %s を自身の HTTP サーバーから取得する",
    async (source) => {
      mockSourceImage(await makeImage(100, 100));
      const response = await request(source === "absolute" ? `${origin}/image.png` : source);
      expect(response.status).toBe(200);
      expectSourceRequests("/image.png");
    },
  );

  it("quality の指定を WebP 出力に反映する", async () => {
    const pixels = Buffer.from(
      Array.from({ length: 256 * 256 * 4 }, (_, index) =>
        index % 4 === 3 ? 255 : (index * 17 + Math.floor(index / 1024)) % 256,
      ),
    );
    const image = await Transformer.fromRgbaPixels(pixels, 256, 256).png();
    mockSourceImage(image);
    mockSourceImage(image);
    const low = await request("image.png", defaultOptions.replace("quality=80", "quality=1"));
    const high = await request("image.png", defaultOptions.replace("quality=80", "quality=100"));
    expect(low.status).toBe(200);
    expect(high.status).toBe(200);
    expect(low.image()).not.toEqual(high.image());
  });

  it("EXIF の向きを補正してから指定サイズに収める", async () => {
    const jpeg = await Transformer.fromRgbaPixels(
      Buffer.alloc(800 * 400 * 4, 255),
      800,
      400,
    ).jpeg();
    // APP1: little-endian TIFF に Orientation=6（時計回り90度）のタグを付ける。
    const exif = Buffer.from(
      "ffe1002245786966000049492a0008000000010012010300010000000600000000000000",
      "hex",
    );
    mockSourceImage(Buffer.concat([jpeg.subarray(0, 2), exif, jpeg.subarray(2)]));
    const response = await request("rotated.jpg");
    expect(response.status).toBe(200);
    expect(await new Transformer(response.image()).metadata()).toMatchObject({
      width: 120,
      height: 240,
    });
  });

  it.each([false, true])(
    "日本語・予約文字とクエリを保持して取得する（絶対 URL: %s）",
    async (absolute) => {
      const source = `${encodeURIComponent("写真 1&2#3+?,%.png")}?version=2&name=a%3Fb`;
      mockSourceImage(await makeImage(100, 100));
      expect((await request(absolute ? `${origin}/${source}` : source)).status).toBe(200);
      expectSourceRequests(`/${source}`);
    },
  );

  it("元画像の更新を次のリクエストに反映する", async () => {
    mockSourceImage(await makeImage(800, 400));
    const before = (await request()).image();
    mockSourceImage(await makeImage(400, 800));
    const after = (await request()).image();
    expect(await new Transformer(before).metadata()).toMatchObject({ width: 240, height: 120 });
    expect(await new Transformer(after).metadata()).toMatchObject({ width: 120, height: 240 });
    expectSourceRequests("/image.png", "/image.png");
  });

  it.each([
    "",
    "width=240",
    defaultOptions.replace("width=240", "width=0"),
    defaultOptions.replace("height=240", "height=-1"),
    defaultOptions.replace("width=240", "width=1.5"),
    defaultOptions.replace("width=240", "width=abc"),
    defaultOptions.replace("quality=80", "quality=0"),
    defaultOptions.replace("quality=80", "quality=101"),
    defaultOptions.replace("quality=80", "quality=1.5"),
    defaultOptions.replace("fit=contain", "fit=cover"),
    defaultOptions.replace("format=webp", "format=jpeg"),
    defaultOptions.replace("width=240", "w=240"),
    `${defaultOptions},blur=2`,
    `${defaultOptions},width=480`,
    `${defaultOptions},`,
  ])("不正・未対応のオプション %s は取得前に拒否する", async (options) => {
    expect((await request("image.png", options)).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    "",
    "https://example.com/image.png",
    "//example.com/image.png",
    "ftp://localhost/image.png",
    "%ZZ.png",
  ])("不正な元画像 %s を取得前に拒否する", async (source) => {
    expect((await request(source)).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("異なるポートの元画像は取得しない", async () => {
    const source = new URL("/image.png", origin);
    source.port = source.port === "80" ? "81" : "80";
    expect((await request(source.href)).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    "画像変換への再帰リクエストを拒否する（絶対 URL: %s）",
    async (absolute) => {
      const source = `/cdn-cgi/image/${defaultOptions}/image.png`;
      expect((await request(absolute ? `${origin}${source}` : source)).status).toBe(400);
      expect(fetch).not.toHaveBeenCalled();
    },
  );

  it.each(["/image.png", "https://example.com/image.png"])(
    "元画像のリダイレクト先 %s を取得せず 502 を返す",
    async (location) => {
      vi.mocked(fetch).mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { location },
        }),
      );
      expect((await request()).status).toBe(502);
      expectSourceRequests("/image.png");
      expect(fetch).toHaveBeenCalledWith(
        new URL("/image.png", origin),
        expect.objectContaining({
          redirect: "manual",
        }),
      );
    },
  );

  it("元画像の取得が 503 を返した場合は 502 を返す", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 503 }));
    expect((await request()).status).toBe(502);
  });

  it("元画像の取得で通信エラーが発生した場合は 502 を返す", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error("Connection closed"));
    expect((await request()).status).toBe(502);
  });

  it("存在しない画像は 404 を返す", async () => {
    expect((await request("missing.png")).status).toBe(404);
  });

  it("変換できない画像は 500 を返す", async () => {
    mockSourceImage(Buffer.from("not an image"));
    expect((await request("broken.png")).status).toBe(500);
  });

  it("非同期処理中の予期しないエラーを後続のエラーハンドラーに渡す", async () => {
    mockSourceImage(await makeImage(100, 100));
    const error = new Error("Failed to send thumbnail");
    const { next } = await requestPath(`/cdn-cgi/image/${defaultOptions}/image.png`, (res) => {
      vi.spyOn(res, "end").mockImplementationOnce(() => {
        throw error;
      });
    });

    expect(next).toHaveBeenCalledExactlyOnceWith(error);
  });

  it.each(["/__thumbnail?src=image.png&size=240", "/cdn-cgi/other", "/other"])(
    "対象外の URL %s は後続に渡す",
    async (url) => {
      const { next } = await requestPath(url);
      expect(next).toHaveBeenCalledExactlyOnceWith();
      expect(fetch).not.toHaveBeenCalled();
    },
  );
});

describe("開発用サムネイルの画像取得先", () => {
  const options = { width: 240, height: 240, quality: 80 };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    "http://localhost:5173/image.png",
    "http://127.0.0.1:5174/image.png",
    "https://127.0.0.1:5173/image.png",
    "http://user:password@127.0.0.1:5173/image.png",
  ])("許可した origin と異なる取得先 %s は通信せず拒否する", async (source) => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("fetch must not be called"));

    const result = await loadDevThumbnail(
      new URL(source),
      options,
      new URL("http://127.0.0.1:5173"),
    );

    expect(result).toMatchObject({ err: true, error: "invalid-source" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("IPv6 の許可した origin から画像を取得する", async () => {
    const image = await makeImage(100, 100);
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(Uint8Array.from(image), { status: 200 }));
    const origin = new URL("http://[::1]:5173");

    const result = await loadDevThumbnail(new URL("/image.png", origin), options, origin);

    expect(result.ok).toBe(true);
    expect(fetchSpy).toHaveBeenCalledOnce();
  });
});
