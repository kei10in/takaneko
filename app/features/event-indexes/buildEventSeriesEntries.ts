import {
  isReleaseEventSeries,
  type EventSeriesEntry,
} from "~/features/event-series/eventSeries.ts";
import { compareEventMeta } from "~/features/events/eventMeta.ts";
import type { EventModule } from "~/features/events/eventModule.ts";

export const buildEventSeriesEntries = (
  events: EventModule[],
  { slug: seriesSlug, keyword }: { slug: string; keyword: string },
): EventSeriesEntry[] => {
  const includeReleaseDetails = isReleaseEventSeries(seriesSlug);
  return events
    .filter(({ meta }) => meta.keywords.includes(keyword))
    .toSorted((a, b) => b.meta.date.localeCompare(a.meta.date) || compareEventMeta(a.meta, b.meta))
    .map(({ slug, meta }) => {
      return {
        slug,
        title: meta.summary,
        status: meta.status,
        category: meta.category,
        liveType: meta.liveType,
        date: meta.date,
        start: meta.start,
        region: meta.region,
        location: meta.location,
        imagePath: meta.images[0]?.path,
        isMakeup: Boolean(meta.makeupFrom?.length),
        meetAndGreetTypes: meta.meetAndGreetTypes,
      };
    });
};
