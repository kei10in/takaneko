// @vitest-environment node

import { execFile } from "node:child_process";
import { mkdtempDisposable, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { expect, test } from "vitest";

const run = promisify(execFile);

test("イベントごとにカレンダーファイルを生成する", async () => {
  await using directory = await mkdtempDisposable(join(tmpdir(), "takaneko-event-ics-"));
  const script = fileURLToPath(new URL("../build-event-ics.ts", import.meta.url));
  const existingCalendar = join(directory.path, "2000-01-01_existing.ics");
  await writeFile(existingCalendar, "BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n", "utf8");

  await run(process.execPath, ["--throw-deprecation", "--import", "tsx", script, directory.path]);

  const calendar = await readFile(
    join(directory.path, "2025-07-10_FM三重「つながるジカン」.ics"),
    "utf8",
  );
  expect(calendar).toContain("BEGIN:VCALENDAR\r\n");
  expect(calendar.match(/^BEGIN:VEVENT\r$/gmu)).toHaveLength(1);
  expect(calendar).toContain("UID:2025-07-10_2cec7ce9@takanekofan.app\r\n");
  expect(calendar).toContain("DTSTART;VALUE=DATE:20250710\r\n");
  expect(calendar).toContain("SUMMARY:FM三重「つながるジカン」\r\n");
  expect(calendar).toContain("URL:https://fmmie.jp/program/tsunagaruzikan/\r\n");

  const anotherCalendar = await readFile(
    join(directory.path, "2025-07-10_ZIP-FM「Neue Musik」.ics"),
    "utf8",
  );
  expect(anotherCalendar).toContain("SUMMARY:ZIP-FM「Neue Musik」\r\n");
  expect(await readFile(existingCalendar, "utf8")).toBe("BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n");
}, 15_000);
