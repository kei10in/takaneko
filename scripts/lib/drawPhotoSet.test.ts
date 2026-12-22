import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { afterEach, describe, expect, it } from "vitest";
import { createDrawPhotoSetCommand, drawPhotoSet } from "./drawPhotoSet.ts";

const run = promisify(execFile);
const temporaryDirectories: string[] = [];
const makeDirectory = async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "draw-photo-set-"));
  temporaryDirectories.push(directory);
  return directory;
};

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("draw photo set arguments", () => {
  it("defaults to the work directory and four photos per member", async () => {
    const inputs: { directory: string; photosPerMember: number }[] = [];
    await createDrawPhotoSetCommand(async (input) => {
      inputs.push(input);
    }).parseAsync([], { from: "user" });
    expect(inputs).toEqual([{ directory: "public/takaneko/goods/work", photosPerMember: 4 }]);
  });

  it("accepts a directory and three photos per member", async () => {
    const inputs: { directory: string; photosPerMember: number }[] = [];
    await createDrawPhotoSetCommand(async (input) => {
      inputs.push(input);
    }).parseAsync(["./photos", "--photos-per-member", "3"], { from: "user" });
    expect(inputs).toEqual([{ directory: "./photos", photosPerMember: 3 }]);
  });

  it.each(["0", "-1", "1.5", "abc", "3x", "9007199254740992"])(
    "rejects invalid count %s",
    async (count) => {
      const command = createDrawPhotoSetCommand(async () => {
        expect.unreachable();
      })
        .exitOverride()
        .configureOutput({ writeErr: () => {} });
      await expect(
        command.parseAsync(["--photos-per-member", count], { from: "user" }),
      ).rejects.toMatchObject({ code: "commander.invalidArgument" });
    },
  );
});

describe("drawPhotoSet", () => {
  it.each([
    { script: "draw-photo-set", width: 154, inset: 0 },
    { script: "draw-miniphoto-set", width: 138, inset: 8 },
  ])(
    "renders all four variations for eight members through $script",
    async ({ script, width, inset }) => {
      const directory = await makeDirectory();
      await Promise.all(
        Array.from({ length: 32 }, async (_, index) => {
          const number = index + 1;
          const brightness = number * 7;
          await sharp({
            create: {
              width: 1,
              height: 1,
              channels: 3,
              background: { r: brightness, g: brightness, b: brightness },
            },
          })
            .png()
            .toFile(path.join(directory, `${number}.png`));
        }),
      );

      await run(process.execPath, ["--import", "tsx", `scripts/${script}.ts`, directory]);

      const output = path.join(directory, "out");
      const columns = [33, 205, 377, 549, 721, 893];
      const rows = [33, 271, 509, 747, 985, 1223];
      const slots = [
        [1, 2, 5, 6, 9, 10],
        [3, 4, 7, 8, 11, 12],
        [13, 14, 17, 18, 21, 22],
        [15, 16, 19, 20, 23, 24],
        [0, 25, 26, 29, 30, 0],
        [0, 27, 28, 31, 32, 0],
      ].flatMap((ids, row) =>
        ids.map((id, column) => ({
          id,
          x: columns[column] + inset,
          y: rows[row],
          width,
          height: 220,
        })),
      );
      const positions = JSON.parse(await readFile(path.join(output, "positions.json"), "utf8"));
      expect(positions).toEqual(slots.filter(({ id }) => id > 0).toSorted((a, b) => a.id - b.id));

      const image = sharp(path.join(output, "generated.webp"));
      expect(await image.metadata()).toMatchObject({ width: 1080, height: 1476, format: "webp" });
      const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
      slots.forEach(({ id, x, y }) => {
        const offset = ((y + 110) * info.width + x + Math.floor(width / 2)) * info.channels;
        // WebP の非可逆圧縮による明るさのわずかな変化を許容する。
        expect(data[offset]).toBeCloseTo(id === 0 ? 255 : id * 7, -1);
      });
    },
  );

  it.each([154, 138])(
    "renders %ipx photos in numeric order with a white empty slot",
    async (width) => {
      const directory = await makeDirectory();
      const colors = ["red", "green", "blue"];
      await Promise.all(
        ["10.png", "02.png", "01.png"].map(async (name, index) => {
          await sharp({
            create: { width: 154, height: 220, channels: 3, background: colors[index] },
          })
            .png()
            .toFile(path.join(directory, name));
        }),
      );
      await writeFile(path.join(directory, "ignored.jpg"), "ignored");
      await mkdir(path.join(directory, "nested"));
      await writeFile(path.join(directory, "nested", "04.png"), "ignored");
      const input = { directory, photosPerMember: 4, size: { width, height: 220 } };
      const result = await drawPhotoSet(input);
      expect(result.ok).toBe(true);
      const output = path.join(directory, "out");
      expect((await readdir(output)).toSorted()).toEqual(["generated.webp", "positions.json"]);
      const positions = JSON.parse(await readFile(path.join(output, "positions.json"), "utf8"));
      const inset = (154 - width) / 2;
      expect(positions).toEqual(
        [
          [377, 33],
          [549, 33],
          [377, 271],
        ].map(([x, y], index) => ({
          id: index + 1,
          x: x + inset,
          y,
          width,
          height: 220,
        })),
      );
      const image = sharp(await readFile(path.join(output, "generated.webp")));
      expect(await image.metadata()).toMatchObject({ width: 1080, height: 524, format: "webp" });
      const sample = async (left: number, top: number) =>
        Array.from(
          await image
            .clone()
            .extract({ left, top, width: 1, height: 1 })
            .removeAlpha()
            .raw()
            .toBuffer(),
        );
      const first = await sample(444, 100);
      const second = await sample(616, 100);
      const third = await sample(444, 338);
      expect(first[2]).toBeGreaterThan(240);
      expect(first[0]).toBeLessThan(10);
      expect(second[1]).toBeGreaterThan(100);
      expect(third[0]).toBeGreaterThan(240);
      expect(await sample(616, 338)).toEqual([255, 255, 255]);
      await writeFile(path.join(output, "positions.json"), "stale");
      expect((await drawPhotoSet(input)).ok).toBe(true);
      expect(JSON.parse(await readFile(path.join(output, "positions.json"), "utf8"))).toEqual(
        positions,
      );
    },
  );

  it("reports an empty input without creating output", async () => {
    const directory = await makeDirectory();
    const result = await drawPhotoSet({
      directory,
      photosPerMember: 4,
      size: { width: 154, height: 220 },
    });
    expect(result).toMatchObject({ err: true, error: { kind: "no-images" } });
    expect(await readdir(directory)).toEqual([]);
  });

  it("reports a missing directory", async () => {
    const directory = path.join(await makeDirectory(), "missing");
    expect(
      await drawPhotoSet({ directory, photosPerMember: 4, size: { width: 154, height: 220 } }),
    ).toMatchObject({ err: true, error: { kind: "generation-failed" } });
  });

  it("reports an unreadable image", async () => {
    const directory = await makeDirectory();
    await writeFile(path.join(directory, "01.png"), "invalid");
    expect(
      await drawPhotoSet({ directory, photosPerMember: 4, size: { width: 154, height: 220 } }),
    ).toMatchObject({ err: true, error: { kind: "generation-failed" } });
  });

  it("reports an output failure", async () => {
    const directory = await makeDirectory();
    await sharp({ create: { width: 10, height: 10, channels: 3, background: "red" } })
      .png()
      .toFile(path.join(directory, "01.png"));
    await writeFile(path.join(directory, "out"), "blocked");
    expect(
      await drawPhotoSet({ directory, photosPerMember: 4, size: { width: 154, height: 220 } }),
    ).toMatchObject({ err: true, error: { kind: "generation-failed" } });
  });
});
