import type { IncomingMessage, ServerResponse } from "node:http";
import { TLSSocket } from "node:tls";
import type { Connect, Plugin } from "vite";
import { loadDevThumbnail } from "./loadDevThumbnail.ts";
import { devThumbnailPrefix, parseDevThumbnailRequest } from "./parseDevThumbnailRequest.ts";

const sendDevThumbnail = async (req: IncomingMessage, res: ServerResponse, requestUrl: string) => {
  res.setHeader("Cache-Control", "no-store");
  const protocol = req.socket instanceof TLSSocket ? "https:" : "http:";
  const origin = URL.parse(`${protocol}//${req.headers.host ?? ""}`);
  const { localAddress, localPort } = req.socket;
  if (!origin || !localAddress || !localPort) {
    res.statusCode = 400;
    res.end("Invalid request origin");
    return;
  }
  const parsed = parseDevThumbnailRequest(requestUrl, origin);
  if (parsed.err) {
    res.statusCode = 400;
    res.end("Invalid thumbnail parameters");
    return;
  }

  // Host ヘッダーによらず、この開発サーバーの接続先だけから画像を取得する。
  const serverHost = localAddress.includes(":") ? `[${localAddress}]` : localAddress;
  const allowedOrigin = new URL(`${protocol}//${serverHost}:${localPort}`);
  const source = new URL(parsed.value.source);
  source.protocol = allowedOrigin.protocol;
  source.host = allowedOrigin.host;
  const result = await loadDevThumbnail(source, parsed.value.options, allowedOrigin);
  if (result.err) {
    const errors = {
      "invalid-source": { status: 400, message: "Invalid image source" },
      "not-found": { status: 404, message: "Image not found" },
      "fetch-failed": { status: 502, message: "Image fetch failed" },
      "conversion-failed": { status: 500, message: "Thumbnail conversion failed" },
    };
    const error = errors[result.error];
    res.statusCode = error.status;
    res.end(error.message);
    return;
  }

  res.setHeader("Content-Type", "image/webp");
  res.end(result.value);
};

export const createDevThumbnailMiddleware =
  () => (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const requestUrl = req.url ?? "";
    if (!requestUrl.startsWith(devThumbnailPrefix)) {
      next();
      return;
    }

    // Connect はミドルウェアが返す Promise を待たない。
    void sendDevThumbnail(req, res, requestUrl).catch(next);
  };

export const devThumbnail = (): Plugin => ({
  name: "takanekono/dev-thumbnail",
  apply: "serve",
  configureServer(server) {
    server.middlewares.use(createDevThumbnailMiddleware());
  },
});
