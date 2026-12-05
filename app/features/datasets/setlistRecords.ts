import type { EventModule } from "~/features/events/eventModule.ts";
import { getPerformedLiveActs } from "~/features/events/performedActs.ts";
import type { NaiveDate } from "~/utils/datetime/NaiveDate.ts";

export interface SetlistRecord {
  section: string;
  order: number;
  song: string;
  costume: string;
  date: string;
  event: string;
  act: string;
  region: string;
  location: string;
}

export const buildSetlistRecords = (events: EventModule[], today: NaiveDate): SetlistRecord[] => {
  const date = today.toString();
  return events
    .toSorted((a, b) => a.slug.localeCompare(b.slug))
    .flatMap(({ meta }) =>
      getPerformedLiveActs(meta, date).flatMap((act) =>
        act.setlist
          .filter((segment) => segment.kind === "song")
          .map((segment) => ({
            section: segment.section,
            order: segment.index + 1,
            song: segment.songTitle,
            costume: segment.costumeNames?.join(", ") ?? "",
            date: meta.date,
            event: meta.summary,
            act: act.title ?? "",
            region: meta.region ?? "",
            location: meta.location ?? "",
          })),
      ),
    );
};
