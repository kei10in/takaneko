import { compareEventMeta } from "~/features/events/eventMeta.ts";
import type { EventModule } from "~/features/events/eventModule.ts";
import type { EventSeriesYear } from "~/features/events/series/eventSeries.ts";
import { groupBy } from "~/utils/map/groupBy.ts";

export const buildEventSeriesYears = (
  events: EventModule[],
  keyword: string,
): EventSeriesYear[] => {
  const entries = events
    .filter(({ meta }) => meta.keywords.includes(keyword))
    .toSorted((a, b) => b.meta.date.localeCompare(a.meta.date) || compareEventMeta(a.meta, b.meta))
    .map(({ slug, meta }) => ({
      slug,
      date: meta.date,
      title: meta.summary,
      location: meta.location,
      imagePath: meta.images[0]?.path,
    }));

  const byYear = groupBy(entries, ({ date }) => date.slice(0, 4));
  return Array.from(byYear, ([year, yearEvents]) => ({ year, events: yearEvents }));
};
