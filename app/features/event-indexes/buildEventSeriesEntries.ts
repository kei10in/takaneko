import type { EventSeriesEntry } from "~/features/event-series/eventSeries.ts";
import { compareEventMeta } from "~/features/events/eventMeta.ts";
import type { EventModule } from "~/features/events/eventModule.ts";

export const buildEventSeriesEntries = (
  events: EventModule[],
  keyword: string,
): EventSeriesEntry[] => {
  return events
    .filter(({ meta }) => meta.keywords.includes(keyword))
    .toSorted((a, b) => b.meta.date.localeCompare(a.meta.date) || compareEventMeta(a.meta, b.meta))
    .map(({ slug, meta }) => ({
      slug,
      date: meta.date,
      title: meta.summary,
      location: meta.location,
      imagePath: meta.images[0]?.path,
    }));
};
