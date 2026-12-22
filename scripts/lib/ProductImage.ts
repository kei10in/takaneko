import { fork } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { ImagePosition } from "~/features/products/product.ts";
import { Size } from "~/utils/types/Size.ts";
import type { RenderProductImageRequest } from "./renderProductImage.ts";

const renderInChildProcess = (request: RenderProductImageRequest): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    // macOS では canvas と sharp が同じ Objective-C クラスを登録する。
    const script = path.resolve(import.meta.dirname, "renderProductImage.ts");
    const renderer = fork(script, {
      execArgv: [],
      serialization: "advanced",
    });
    let result: unknown;
    renderer.once("message", (message: unknown) => {
      result = message;
    });
    renderer.once("error", reject);
    renderer.once("close", (code, signal) => {
      if (result instanceof Error) {
        reject(result);
      } else if (code === 0 && Buffer.isBuffer(result)) {
        resolve(result);
      } else {
        reject(new Error(`画像生成プロセスから結果を受け取れませんでした (${signal ?? code})。`));
      }
    });
    renderer.send(request, (error) => {
      if (error) {
        renderer.kill();
        reject(error);
      }
    });
  });

interface MemberLayout {
  columnsPerMember: number;
  rowsPerMember: number;
  membersPerRow: number;
  centerMembers: boolean;
}

export class ProductImage {
  readonly frame: Size;
  readonly xMargin: number;
  readonly yMargin: number;
  readonly xSpace: number;

  // 描画する各々の画像のサイズ
  readonly image: Size;

  // 写真ごとに割り当てられる矩形のサイズ。生写真やミニフォトはこの矩形内に描画される。
  // 描画する画像のサイズによって、画像全体のサイズが変わらないようにするためのもの。
  readonly box: Size;

  // 全体の画像サイズ
  readonly size: Size;
  readonly columns: number;
  private readonly memberLayout: MemberLayout;

  constructor(
    private files: string[],
    option: { size?: Size; photosPerMember?: number },
  ) {
    this.frame = { width: 33, height: 33 };
    this.xMargin = 18;
    this.yMargin = 18;
    this.xSpace = this.xMargin;

    this.image = option.size ?? { width: 154, height: 220 };

    this.box = {
      width: 154,
      height: 220,
    };

    this.memberLayout =
      option.photosPerMember === 4
        ? { columnsPerMember: 2, rowsPerMember: 2, membersPerRow: 3, centerMembers: true }
        : {
            columnsPerMember: option.photosPerMember ?? 3,
            rowsPerMember: 1,
            membersPerRow: 2,
            centerMembers: false,
          };
    const { columnsPerMember, rowsPerMember, membersPerRow } = this.memberLayout;
    this.columns = columnsPerMember * membersPerRow;
    const photosPerRowOfMembers = this.columns * rowsPerMember;
    // 枚数の指定がない場合は、従来の 6 列 × 5 行のレイアウトを使う。
    const rows =
      option.photosPerMember == undefined
        ? 5
        : Math.ceil(files.length / photosPerRowOfMembers) * rowsPerMember;
    this.size = {
      width:
        this.frame.width * 2 +
        this.box.width * this.columns +
        this.xSpace * (this.columns - 2) +
        this.xMargin,
      height: this.frame.height * 2 + this.box.height * rows + this.yMargin * Math.max(0, rows - 1),
    };
  }

  photoRects(): ImagePosition[] {
    const { columnsPerMember, rowsPerMember, membersPerRow, centerMembers } = this.memberLayout;
    const photosPerMember = columnsPerMember * rowsPerMember;
    const memberCount = Math.ceil(this.files.length / photosPerMember);
    return this.files.map((_, index) => {
      const member = Math.floor(index / photosPerMember);
      const variation = index % photosPerMember;
      const memberRow = Math.floor(member / membersPerRow);
      const remainingMembers = memberCount - memberRow * membersPerRow;
      const emptyMembers = centerMembers ? Math.max(0, membersPerRow - remainingMembers) : 0;
      const leadingColumns = (emptyMembers * columnsPerMember) / 2;
      const row = memberRow * rowsPerMember + Math.floor(variation / columnsPerMember);
      const col =
        leadingColumns +
        (member % membersPerRow) * columnsPerMember +
        (variation % columnsPerMember);

      const width = Math.min(this.image.width, this.box.width);
      const height = Math.min(this.image.height, this.box.height);

      const boxX =
        this.frame.width +
        col * (this.box.width + this.xSpace) +
        (col >= this.columns / 2 ? this.xMargin - this.xSpace : 0);
      const boxY = this.frame.height + row * (this.box.height + this.yMargin);

      // この画像生成では必ず格子点に配置しないといけない。
      const x = boxX + Math.floor((this.box.width - width) / 2);
      const y = boxY + Math.floor((this.box.height - height) / 2);

      return { id: index + 1, x, y, width, height };
    });
  }

  writePositions(output: string) {
    const positions = this.photoRects();
    fs.writeFileSync(output, JSON.stringify(positions, null, 2));
  }

  async render(): Promise<{
    buffer: Buffer;
    positions: ImagePosition[];
    size: Size;
  }> {
    const positions = this.photoRects();
    const buffer = await renderInChildProcess({ files: this.files, positions, size: this.size });
    return { buffer, positions, size: this.size };
  }

  async draw(output: string) {
    const { buffer } = await this.render();
    fs.writeFileSync(output, buffer);
  }
}
