import { createEvent } from "ics";
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { convertEventMetaToEventAttributes } from "~/features/events/ical.ts";
import { EventIcsDirectory, eventIcsFile } from "~/features/site-resources/eventIcs.ts";
import { Events } from "./lib/events.ts";
import { registerMdx } from "./lib/registerMdx.ts";

const main = async () => {
  registerMdx();
  const generatedDirectory = join(import.meta.dirname, "..", "public", EventIcsDirectory);
  const outputDirectory = resolve(process.argv[2] ?? generatedDirectory);
  const events = await Events.importAllEventModules();
  const calendars = await Promise.all(
    events.map(async ({ slug, meta }) => {
      const attributes = await convertEventMetaToEventAttributes(slug, meta);
      const { error, value } = createEvent(attributes);
      if (value == undefined) {
        throw new Error(`Failed to generate ICS for ${slug}`, { cause: error });
      }

      return { filename: eventIcsFile(slug).filename, contents: value };
    }),
  );

  mkdirSync(outputDirectory, { recursive: true });
  calendars.forEach(({ filename, contents }) => {
    writeFileSync(join(outputDirectory, filename), contents, "utf8");
  });

  // 削除や改名されたイベントのファイルは、生成専用のディレクトリーから取り除く。
  if (outputDirectory == generatedDirectory) {
    const filenames = new Set(calendars.map(({ filename }) => filename));
    readdirSync(outputDirectory, { withFileTypes: true })
      .filter(
        (entry) => entry.isFile() && entry.name.endsWith(".ics") && !filenames.has(entry.name),
      )
      .forEach((entry) => unlinkSync(join(outputDirectory, entry.name)));
  }
};

await main();
