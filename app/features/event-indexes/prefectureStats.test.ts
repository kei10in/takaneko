import { describe, expect, it } from "vitest";
import type { ActDescription } from "~/features/events/act.ts";
import { validateEventMeta, type EventMetaDescriptor } from "~/features/events/eventMeta.ts";
import { buildPrefectureStatsData } from "./prefectureStats.ts";

const event = (overrides: Partial<EventMetaDescriptor>) => {
  const meta = validateEventMeta({ category: "LIVE", liveType: "SOLO", ...overrides });
  if (meta == undefined) {
    throw new Error("Invalid test event");
  }
  return meta;
};

const liveAct: ActDescription = { title: "公演", types: ["LIVE"], setlist: ["Song A"] };

describe("buildPrefectureStatsData", () => {
  it("東京を含む都道府県ごとに実施されたライブをイベント単位で数える", () => {
    const result = buildPrefectureStatsData(
      [
        event({
          summary: "2公演あるライブ",
          date: "2026-01-01",
          region: "大阪",
          acts: [liveAct, { ...liveAct, setlist: ["Song B"] }],
        }),
        event({
          summary: "セットリスト不明のライブ",
          date: "2026-01-02",
          region: "愛知",
          acts: [{ ...liveAct, setlist: [] }],
        }),
        event({
          summary: "出演不明のイベント",
          date: "2026-01-03",
          region: "京都",
          acts: [],
        }),
        event({
          summary: "公演が中止になったライブ",
          date: "2026-01-04",
          region: "京都",
          acts: [{ ...liveAct, status: "CANCELED" }],
        }),
        event({
          summary: "延期されたライブ",
          date: "2026-01-05",
          region: "大阪",
          status: "RESCHEDULED",
          acts: [liveAct],
        }),
        event({
          summary: "当日に予定されているライブ",
          date: "2026-02-01",
          region: "大阪",
          acts: [liveAct],
        }),
        event({
          summary: "東京のライブ",
          date: "2026-01-05",
          region: "東京",
          acts: [liveAct],
        }),
      ],
      "2026-02-01",
    );

    expect(result.filter(({ count }) => count > 0)).toEqual([
      { name: "東京", count: 1 },
      { name: "愛知", count: 1 },
      { name: "大阪", count: 1 },
    ]);
    expect(result.find(({ name }) => name === "京都")).toEqual({ name: "京都", count: 0 });
  });
});
