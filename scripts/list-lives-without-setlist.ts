import { register } from "node:module";
import { getPerformedLiveActs, wasEventHeldBefore } from "~/features/events/performedActs.ts";
import { NaiveDate } from "../app/utils/datetime/NaiveDate.ts";
import { Events } from "./lib/events.ts";

register("@mdx-js/node-loader", import.meta.url);

const main = async () => {
  const today = NaiveDate.todayInJapan().toString();
  const events = await Events.importAllEventModules();
  // events: [slug, meta]
  const livesWithoutSetlist = events
    .filter(({ meta }) => {
      if (meta.liveType == undefined || !wasEventHeldBefore(meta, today)) {
        return false;
      }

      return (
        meta.acts.length === 0 ||
        getPerformedLiveActs(meta, today).some(
          (act) => !act.setlist.some((segment) => segment.kind === "song"),
        )
      );
    })
    .map(({ slug }) => slug)
    .toSorted()
    .toReversed();

  for (const slug of livesWithoutSetlist) {
    console.log(slug);
  }
};

await main();
