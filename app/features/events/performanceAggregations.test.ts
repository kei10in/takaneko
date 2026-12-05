import { describe, expect, it } from "vitest";
import { buildLivesForSongs } from "~/features/event-indexes/buildLivesForSongs.ts";
import { makeLivesForCostumes } from "~/features/event-indexes/costumeActivities.ts";
import { makeSongPerformedList } from "~/features/event-indexes/songPerformanceStats.ts";
import { buildSetlistEvents } from "~/features/setlists/buildSetlistEvents.ts";
import { ALL_SONGS } from "~/features/songs/songs.ts";
import { aggregatePrefectureStats } from "~/features/stats/pref.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import type { ActDescription } from "./act.ts";
import { validateEventMeta, type EventMetaDescriptor } from "./eventMeta.ts";
import type { EventModule } from "./eventModule.ts";

const today = new NaiveDate(2026, 2, 1);
const songName = "ファンサ";
const costume = "アンチファン衣装";
const setlist = [`衣装: ${costume}`, `[撮影可能]${songName}`];

const sourceEvent = (slug: string, overrides: Partial<EventMetaDescriptor> = {}): EventModule => {
  const meta = validateEventMeta({
    summary: slug,
    category: "LIVE",
    liveType: "SOLO",
    date: "2026-01-01",
    region: "大阪",
    acts: [stage("昼")],
    ...overrides,
  });
  if (meta == undefined) {
    throw new Error(`Invalid test event (${slug})`);
  }
  return { slug, filename: `${slug}.ts`, meta, Content: () => null };
};

const stage = (title: string, overrides: Partial<ActDescription> = {}): ActDescription => ({
  title,
  types: ["LIVE"],
  setlist,
  ...overrides,
});

const events = [
  sourceEvent("held", {
    acts: [
      stage("昼"),
      stage("夜", { setlist: [...setlist, `[Cover: mona]${songName}`] }),
      stage("中止", { status: "CANCELED" }),
      stage("延期", { status: "RESCHEDULED" }),
      stage("辞退", { status: "WITHDRAWN" }),
      stage("トーク", { types: ["TALK"] }),
    ],
  }),
  sourceEvent("session", {
    category: "STREAMING",
    liveType: undefined,
    date: "2026-01-02",
    acts: [stage("バンドセッション", { types: ["MUSIC SESSION"] })],
  }),
  sourceEvent("canceled", { status: "CANCELED", date: "2026-01-03" }),
  sourceEvent("rescheduled", { status: "RESCHEDULED", date: "2026-01-04" }),
  sourceEvent("withdrawn", { status: "WITHDRAWN", date: "2026-01-05" }),
  sourceEvent("today", { date: "2026-02-01" }),
  sourceEvent("future", { date: "2026-02-02" }),
  sourceEvent("canceled-stage", { acts: [stage("中止", { status: "CANCELED" })] }),
  sourceEvent("talk", { acts: [stage("トーク", { types: ["TALK"], setlist: [] })] }),
  sourceEvent("unknown-stages", { acts: [] }),
  sourceEvent("unknown-setlist", {
    date: "2026-01-31",
    region: "愛知",
    acts: [stage("昼", { setlist: [] })],
  }),
];

describe("イベントから生成する披露実績", () => {
  it("楽曲別のライブ履歴と撮影可能回数は実施されたライブ枠だけを数える", () => {
    const result = buildLivesForSongs(events, today).find((entry) => entry.name === songName);

    expect(
      result?.lives.map(({ event, segments }) => [event.slug, segments.map((s) => s.actTitle)]),
    ).toEqual([["held", ["昼", "夜", "夜"]]]);
    expect(result?.count).toBe(3);
    expect(result?.cameraCaptureAllowedCount).toBe(2);
    expect(result?.recentPerformanceRate).toEqual({ performedCount: 1, eventCount: 1 });
  });

  it("曲別の集計では実施されたライブ枠での披露日を記録し、カバーは除外する", () => {
    const result = makeSongPerformedList(events, ALL_SONGS, today);

    expect(result.songs.find(({ title }) => title === songName)?.lives).toEqual([
      "2026-01-01",
      "2026-01-01",
    ]);
  });

  it("衣装の着用履歴では実施されたライブ枠だけを数え、特典会も記録する", () => {
    const result = makeLivesForCostumes(
      [
        ...events,
        sourceEvent("meet-and-greet", {
          category: "MEET_AND_GREET",
          liveType: undefined,
          costume,
          acts: [],
        }),
      ],
      today,
    ).find((entry) => entry.costumeName === costume);

    expect(result?.count).toBe(2);
    expect(
      result?.lives.map(({ event, acts }) => [event.slug, acts.map((a) => a.actTitle)]),
    ).toEqual([["held", ["昼", "夜"]]]);
    expect(result?.meetAndGreets.map(({ event }) => event.slug)).toEqual(["meet-and-greet"]);
  });
});

describe("開催されたライブの集計", () => {
  it("都道府県ごとにライブを開催したイベントを数え、セットリストが不明な公演も含める", () => {
    const result = aggregatePrefectureStats(
      [...events, sourceEvent("tokyo", { region: "東京" })],
      today,
    );

    expect(result.filter(({ count }) => count > 0)).toEqual([
      { name: "愛知", count: 1 },
      { name: "大阪", count: 1 },
    ]);
    expect(result.find(({ name }) => name === "京都")?.count).toBe(0);
    expect(result.some(({ name }) => name === "東京")).toBe(false);
  });

  it("セットリスト検索に実施したステージと枠未登録のライブを掲載する", () => {
    const result = buildSetlistEvents(events, today);

    expect(
      result.map(({ slug, actCount, acts }) => [
        slug,
        actCount,
        acts.map(({ songCount }) => songCount),
      ]),
    ).toEqual([
      ["unknown-setlist", 1, [0]],
      ["unknown-stages", 0, [0]],
      ["held", 2, [1, 2]],
    ]);
  });
});
