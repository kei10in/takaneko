import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { ProductImage } from "./ProductImage.ts";

describe("ProductImage", () => {
  it.each([
    { count: 8, height: 524 },
    { count: 9, height: 524 },
    { count: 12, height: 524 },
    { count: 13, height: 1000 },
    { count: 35, height: 1476 },
    { count: 36, height: 1476 },
  ])("lays out $count images with four photos per member", ({ count, height }) => {
    const files = Array.from({ length: count }, () => "unused.png");
    const image = new ProductImage(files, { photosPerMember: 4 });
    expect(image.size).toEqual({ width: 1080, height });
    expect(image.photoRects().map(({ id }) => id)).toEqual(files.map((_, index) => index + 1));
  });

  it("keeps two members on each row for three photos per member", () => {
    const files = Array.from({ length: 7 }, () => "unused.png");
    const image = new ProductImage(files, { photosPerMember: 3 });
    expect(image.size).toEqual({ width: 1080, height: 524 });
    expect(image.photoRects()[6]).toEqual({ id: 7, x: 33, y: 271, width: 154, height: 220 });
  });

  it("renders an image and positions without writing files", async () => {
    const files = [
      "public/takaneko/live-goods/2025-08-24_LIVE 2025 SUMMER in SEOUL_JP.jpg",
      "public/takaneko/live-goods/2025-08-24_LIVE 2025 SUMMER in SEOUL_JP.jpg",
    ];
    const productImage = new ProductImage(files, { size: { width: 154, height: 220 } });

    const rendered = await productImage.render();
    const metadata = await sharp(rendered.buffer).metadata();

    expect(rendered.positions).toEqual([
      { id: 1, x: 33, y: 33, width: 154, height: 220 },
      { id: 2, x: 205, y: 33, width: 154, height: 220 },
    ]);
    expect(metadata).toMatchObject({ width: 1080, height: 1238, format: "webp" });
  });
});
