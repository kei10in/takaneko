import { compareEventMeta } from "~/features/events/eventMeta.ts";
import type { EventModule } from "~/features/events/eventModule.ts";
import type { EventSeriesYear } from "~/features/events/series/eventSeries.ts";

export const buildEventSeriesYears = (
  events: EventModule[],
  keyword: string,
): EventSeriesYear[] => {
  const byYear = new Map<string, EventSeriesYear>();
  events
    .filter(({ meta }) => meta.keywords.includes(keyword))
    .toSorted((a, b) => {
      const dateOrder = b.meta.date.localeCompare(a.meta.date);
      return dateOrder !== 0 ? dateOrder : compareEventMeta(a.meta, b.meta);
    })
    .forEach(({ slug, meta }) => {
      const year = meta.date.slice(0, 4);
      const group = byYear.get(year) ?? { year, events: [] };
      group.events.push({
        slug,
        date: meta.date,
        title: meta.summary,
        location: meta.location,
        imagePath: meta.images[0]?.path,
      });
      byYear.set(year, group);
    });
  return [...byYear.values()];
};
