import { aggregateLiveCounts } from "~/features/live-stats/liveCounts.ts";
import type { LiveStatsSummary, MonthlyLiveCounts } from "~/features/stats/lives/liveStatsData.ts";

export const buildLiveStatsSummary = (
  monthlyEvents: MonthlyLiveCounts[],
  monthlyStages: MonthlyLiveCounts[],
  days: number,
): LiveStatsSummary => {
  const events = aggregateLiveCounts(monthlyEvents);
  const stages = aggregateLiveCounts(monthlyStages);
  return {
    events: events.total,
    stages: stages.total,
    days,
    soloStages: stages.solo,
    jointStages: stages.joint,
  };
};
