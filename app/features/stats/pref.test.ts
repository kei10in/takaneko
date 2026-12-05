import { describe, expect, it } from "vitest";
import { makeAct, sourceEvent } from "~/features/setlists/testFixtures.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { aggregatePrefectureStats } from "./pref.ts";

describe("aggregatePrefectureStats", () => {
  it("都道府県ごとに実施されたライブをイベント単位で数え、東京を除外する", () => {
    const result = aggregatePrefectureStats(
      [
        sourceEvent({
          slug: "two-acts",
          date: "2026-01-01",
          liveType: "SOLO",
          region: "大阪",
          acts: [makeAct(["Song A"]), makeAct(["Song B"])],
        }),
        sourceEvent({
          slug: "unknown-setlist",
          date: "2026-01-02",
          liveType: "SOLO",
          region: "愛知",
          acts: [makeAct([])],
        }),
        sourceEvent({
          slug: "unknown-acts",
          date: "2026-01-03",
          liveType: "SOLO",
          region: "京都",
          acts: [],
        }),
        sourceEvent({
          slug: "canceled-act",
          date: "2026-01-04",
          liveType: "SOLO",
          region: "京都",
          acts: [{ ...makeAct(["Song A"]), status: "CANCELED" }],
        }),
        sourceEvent({
          slug: "rescheduled-live",
          date: "2026-01-05",
          liveType: "SOLO",
          region: "大阪",
          status: "RESCHEDULED",
          acts: [makeAct(["Song A"])],
        }),
        sourceEvent({
          slug: "todays-live",
          date: "2026-02-01",
          liveType: "SOLO",
          region: "大阪",
          acts: [makeAct(["Song A"])],
        }),
        sourceEvent({
          slug: "tokyo-live",
          date: "2026-01-05",
          liveType: "SOLO",
          region: "東京",
          acts: [makeAct(["Song A"])],
        }),
      ],
      new NaiveDate(2026, 2, 1),
    );

    expect(result.filter(({ count }) => count > 0)).toEqual([
      { name: "愛知", count: 1 },
      { name: "大阪", count: 1 },
    ]);
    expect(result.find(({ name }) => name === "京都")).toEqual({ name: "京都", count: 0 });
    expect(result.map(({ name }) => name)).not.toContain("東京");
  });
});
