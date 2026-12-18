// @vitest-environment node

import { execFile } from "node:child_process";
import { mkdtempDisposable, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { expect, test } from "vitest";

const run = promisify(execFile);

test("generates a calendar from event files without using deprecated Node APIs", async () => {
  await using directory = await mkdtempDisposable(join(tmpdir(), "takaneko-calendar-"));
  const script = fileURLToPath(new URL("../build-calendar.ts", import.meta.url));
  const output = join(directory.path, "calendar.ics");

  await run(process.execPath, ["--throw-deprecation", "--import", "tsx", script, "all", output]);

  const calendar = await readFile(output, "utf8");
  expect(calendar).toContain("BEGIN:VCALENDAR");
  expect(calendar).toContain("BEGIN:VEVENT");
}, 15_000);
