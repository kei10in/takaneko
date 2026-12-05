import { DebutDate } from "~/constants.ts";
import type { EventMeta } from "~/features/events/eventMeta.ts";
import { getLiveCategory, type LiveCategory } from "~/features/events/LiveCategory.ts";
import { getPerformedLiveActs } from "~/features/events/performedActs.ts";
import { emptyLiveCounts } from "~/features/live-stats/liveCounts.ts";
import type { LiveCounts, LiveStatsData } from "~/features/stats/lives/liveStatsData.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { buildLiveStatsSummary } from "./liveStatsSummary.ts";

interface PerformedLiveEvent {
  date: string;
  category: LiveCategory;
  stageCount: number;
}

const aggregatePeriod = (
  events: PerformedLiveEvent[],
): { eventCounts: LiveCounts; stageCounts: LiveCounts } => {
  const eventCounts = events.reduce(
    (counts, { category }) => ({
      ...counts,
      total: counts.total + 1,
      [category]: counts[category] + 1,
    }),
    emptyLiveCounts(),
  );
  const stageCounts = events.reduce(
    (counts, { category, stageCount }) => ({
      ...counts,
      total: counts.total + stageCount,
      [category]: counts[category] + stageCount,
    }),
    emptyLiveCounts(),
  );
  return { eventCounts, stageCounts };
};

const aggregateLiveHistory = (
  liveEvents: PerformedLiveEvent[],
  today: string,
): Pick<
  LiveStatsData,
  "monthlyEvents" | "careerYearlyEvents" | "monthlyStages" | "careerYearlyStages"
> => {
  const monthly = [...new Set(liveEvents.map((event) => event.date.slice(0, 7)))]
    .toSorted()
    .map((month) => ({
      month,
      ...aggregatePeriod(liveEvents.filter((event) => event.date.startsWith(month))),
    }));
  const current = NaiveDate.parseUnsafe(today);
  const anniversary = new NaiveDate(current.year, DebutDate.month, DebutDate.day);
  const careerCount = Math.max(
    0,
    current.year - DebutDate.year + (current.compareTo(anniversary) >= 0 ? 1 : 0),
  );
  // 活動年は月の途中で区切るため、月別データからではなくイベントの日付から集計する。
  const careerYearly = Array.from({ length: careerCount }, (_, index) => {
    const start = new NaiveDate(DebutDate.year + index, DebutDate.month, DebutDate.day).toString();
    const end = new NaiveDate(
      DebutDate.year + index + 1,
      DebutDate.month,
      DebutDate.day,
    ).toString();
    return {
      year: index + 1,
      ...aggregatePeriod(liveEvents.filter((event) => start <= event.date && event.date < end)),
    };
  });
  return {
    monthlyEvents: monthly.map(({ month, eventCounts }) => ({ month, ...eventCounts })),
    careerYearlyEvents: careerYearly.map(({ year, eventCounts }) => ({ year, ...eventCounts })),
    monthlyStages: monthly.map(({ month, stageCounts }) => ({ month, ...stageCounts })),
    careerYearlyStages: careerYearly.map(({ year, stageCounts }) => ({ year, ...stageCounts })),
  };
};

export const buildLiveStatsData = (events: EventMeta[], today: string): LiveStatsData => {
  const liveEvents = events.flatMap((event): PerformedLiveEvent[] => {
    const stageCount = getPerformedLiveActs(event, today).length;
    if (event.liveType == undefined || stageCount === 0) {
      return [];
    }
    return [{ date: event.date, category: getLiveCategory(event.liveType), stageCount }];
  });
  const history = aggregateLiveHistory(liveEvents, today);
  const days = new Set(liveEvents.map((event) => event.date)).size;
  return {
    aggregatedOn: today,
    summary: buildLiveStatsSummary(history.monthlyEvents, history.monthlyStages, days),
    ...history,
  };
};
