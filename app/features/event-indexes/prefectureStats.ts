import type { EventMeta } from "~/features/events/eventMeta.ts";
import { JAPAN_PREFECTURES } from "~/features/events/japanPrefectures.ts";
import { getPerformedLiveActs } from "~/features/events/performedActs.ts";
import type { PrefectureStatsData } from "~/features/stats/prefectures/prefectureStatsData.ts";

export const buildPrefectureStatsData = (
  events: EventMeta[],
  today: string,
): PrefectureStatsData => {
  const stats = new Map(JAPAN_PREFECTURES.map((name) => [name, { name, count: 0 }]));

  events.forEach((event) => {
    if (event.region == undefined || event.liveType == undefined) {
      return;
    }

    const prefecture = stats.get(event.region);
    if (prefecture != undefined && getPerformedLiveActs(event, today).length > 0) {
      prefecture.count += 1;
    }
  });

  return [...stats.values()];
};
