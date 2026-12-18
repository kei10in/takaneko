import { Transformer } from "@napi-rs/image";
import { createCanvas, loadImage } from "canvas";
import type { ImagePosition } from "~/features/products/product.ts";
import type { Size } from "~/utils/types/Size.ts";

export interface RenderProductImageRequest {
  files: string[];
  positions: ImagePosition[];
  size: Size;
}

const renderProductImage = async ({
  files,
  positions,
  size,
}: RenderProductImageRequest): Promise<Buffer> => {
  const canvas = createCanvas(size.width, size.height);
  const context = canvas.getContext("2d");
  context.fillStyle = "white";
  context.fillRect(0, 0, size.width, size.height);

  for (const [index, file] of files.entries()) {
    const pos = positions[index];
    const { x, y, width, height } = pos;

    const image = await loadImage(file);
    const scale = Math.min(image.naturalWidth / width, image.naturalHeight / height);

    const crop = {
      x: (image.naturalWidth - width * scale) / 2,
      y: (image.naturalHeight - height * scale) / 2,
      width: width * scale,
      height: height * scale,
    };

    context.drawImage(image, crop.x, crop.y, crop.width, crop.height, x, y, width, height);
  }

  const png = canvas.toBuffer("image/png");
  return new Transformer(png).webp(95);
};

const reply = (result: Buffer | Error): void => {
  process.send?.(result, () => {
    if (process.connected) {
      process.disconnect?.();
    }
  });
};

process.once("message", (request: RenderProductImageRequest) => {
  void renderProductImage(request).then(reply, (error: unknown) => {
    reply(error instanceof Error ? error : new Error(String(error)));
  });
});
