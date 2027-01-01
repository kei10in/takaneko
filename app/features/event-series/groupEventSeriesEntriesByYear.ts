import { groupBy } from "~/utils/map/groupBy.ts";
import type { EventSeriesEntry } from "./eventSeries.ts";

export const groupEventSeriesEntriesByYear = (entries: readonly EventSeriesEntry[]) =>
  Array.from(groupBy(entries, ({ date }) => date.slice(0, 4)));
