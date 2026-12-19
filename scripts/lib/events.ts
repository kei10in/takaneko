import { glob } from "glob";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { EventRepository } from "~/features/events/EventRepository.ts";

const importGlob = (): Record<string, () => Promise<unknown>> => {
  const scriptDir = import.meta.dirname;
  const eventsDir = path.resolve(scriptDir, "..", "..", "app", "features", "events");
  // イベントの索引が従来どおり新しい日付から並ぶよう、パスを降順にそろえる。
  const files = glob
    .sync(`${eventsDir.replace(/\\/gu, "/")}/*/**/*.{mdx,tsx,ts}`)
    .toSorted()
    .toReversed();

  return Object.fromEntries(
    files.map((f) => {
      return [path.basename(f), () => import(pathToFileURL(f).href)];
    }),
  );
};

const modules = importGlob();

export const Events = new EventRepository(modules);
