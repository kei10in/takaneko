import { describe, expect, it } from "vitest";
import { Act } from "~/features/events/act.ts";
import type { EventStatus } from "~/features/events/eventMeta.ts";
import { EventModule } from "~/features/events/eventModule.ts";
import { parseSetlist } from "~/features/events/setlist.ts";
import { makeEventMetaForTest } from "~/features/events/testUtils.ts";
import { ALL_SONGS } from "~/features/songs/songs.ts";
import { LivesForSong } from "~/features/stats/songs/lives.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { buildLivesForSongs } from "./buildLivesForSongs.ts";

const liveAct = (songs: string[], overrides: Partial<Act> = {}): Act => ({
  types: ["LIVE"],
  absent: [],
  links: [],
  setlist: parseSetlist(songs),
  ...overrides,
});

const event = (slug: string, date: string, acts: Act[], status?: EventStatus): EventModule => ({
  slug,
  filename: `${slug}.ts`,
  Content: () => null,
  meta: makeEventMetaForTest({
    date,
    acts,
    liveType: "SOLO",
    status,
  }),
});

const rateFor = (events: EventModule[]) =>
  buildLivesForSongs(events, new NaiveDate(2026, 2, 1)).find((song) => song.name === "ファンサ")
    ?.recentPerformanceRate;

describe("buildLivesForSongs", () => {
  it("同じ公演内でも撮影可能な披露を曲ごとに1回ずつ数える", () => {
    const songs = buildLivesForSongs(
      [
        event("first", "2026-01-01", [
          liveAct(["[撮影可能]ファンサ", "ファンサ", "[撮影可能]ファンサ", "ユメムスビ"]),
        ]),
        event("second", "2026-01-02", [liveAct(["ファンサ", "[撮影可能]可愛くてごめん"])]),
      ],
      new NaiveDate(2026, 2, 1),
    );

    const countFor = (name: string) =>
      LivesForSong.parse(songs.find((song) => song.name === name)).cameraCaptureAllowedCount;

    expect(countFor("ファンサ")).toBe(2);
    expect(countFor("可愛くてごめん")).toBe(1);
    expect(countFor("ユメムスビ")).toBe(0);
    expect(countFor("誇り高きアイドル")).toBe(0);
  });

  it("開催済みの各ライブ枠からカバー曲を除いた披露を履歴に記録する", () => {
    const songs = buildLivesForSongs(
      [
        event("held", "2026-01-01", [
          liveAct(["[撮影可能]ファンサ"], { title: "昼" }),
          liveAct(["[撮影可能]ファンサ", "[Cover: mona]ファンサ"], { title: "夜" }),
          liveAct(["[撮影可能]ファンサ"], { title: "中止", status: "CANCELED" }),
          liveAct(["[撮影可能]ファンサ"], { title: "トーク", types: ["TALK"] }),
        ]),
        event("withdrawn", "2026-01-02", [liveAct(["[撮影可能]ファンサ"])], "WITHDRAWN"),
      ],
      new NaiveDate(2026, 2, 1),
    );

    expect(songs.find(({ name }) => name === "ファンサ")).toMatchObject({
      count: 2,
      lives: [
        {
          event: { slug: "held" },
          segments: [{ actTitle: "昼" }, { actTitle: "夜" }],
        },
      ],
    });
  });

  it("コラボ披露を履歴、披露回数、撮影可能回数、衣装別回数から除外する", () => {
    const songs = buildLivesForSongs(
      [
        event("solo", "2026-01-01", [liveAct(["衣装: 単独衣装", "[撮影可能]ファンサ"])]),
        event("mixed", "2026-01-02", [
          liveAct([
            "衣装: コラボ衣装",
            "[コラボ][撮影可能]ファンサ (葉月紗蘭、TEAM SHACHI)",
            "衣装: ユニット衣装",
            "[撮影可能]ファンサ (葉月紗蘭)",
            "衣装: コラボ衣装",
            "[コラボ][撮影可能]ファンサ (TEAM SHACHI)",
            "衣装: 単独衣装",
            "ファンサ (高嶺のなでしこ)",
          ]),
        ]),
      ],
      new NaiveDate(2026, 2, 1),
    );

    expect(songs.find(({ name }) => name === "ファンサ")).toMatchObject({
      count: 3,
      cameraCaptureAllowedCount: 2,
      costumeStats: [
        { costumeName: "単独衣装", count: 2 },
        { costumeName: "ユニット衣装", count: 1 },
      ],
      lives: [
        { event: { slug: "solo" }, segments: [{ index: 0 }] },
        {
          event: { slug: "mixed" },
          segments: [
            { index: 1, members: ["葉月紗蘭"] },
            { index: 3, members: undefined },
          ],
        },
      ],
    });
  });

  it("ゲスト共演した通常披露を分子に含め、ゲスト共演したカバーは母数だけに含める", () => {
    const events = [
      event("solo", "2026-01-01", [liveAct(["ファンサ"])]),
      event("featured", "2026-01-02", [liveAct(["[feat] ファンサ"])]),
      event("guest-listed", "2026-01-03", [
        liveAct(["[feat] ファンサ (高嶺のなでしこ、Guest Artist)"]),
      ]),
      event("guest-cover", "2026-01-04", [
        liveAct(["[Cover: mona][feat] ファンサ (高嶺のなでしこ、Guest Artist)"]),
      ]),
    ];
    const songs = buildLivesForSongs(events, new NaiveDate(2026, 2, 1));

    expect(songs.find(({ name }) => name === "ファンサ")).toMatchObject({
      count: 3,
      recentPerformanceRate: { performedCount: 3, eventCount: 4 },
    });
  });

  describe("披露回数順位", () => {
    it("累計披露回数で順位を付け、同数は同順位として次の順位を飛ばす", () => {
      const songs = buildLivesForSongs(
        [
          event("first", "2026-01-01", [
            liveAct(["ファンサ", "ファンサ", "ユメムスビ", "可愛くてごめん"]),
          ]),
          event("second", "2026-01-02", [
            liveAct(["ファンサ", "ユメムスビ", "可愛くてごめん", "誇り高きアイドル"]),
          ]),
        ],
        new NaiveDate(2026, 2, 1),
      );

      expect(songs.find((song) => song.name === "ファンサ")?.performanceRanking).toEqual({
        rank: 1,
        songCount: ALL_SONGS.length,
      });
      ["ユメムスビ", "可愛くてごめん"].forEach((name) => {
        expect(songs.find((song) => song.name === name)?.performanceRanking).toEqual({
          rank: 2,
          songCount: ALL_SONGS.length,
        });
      });
      expect(songs.find((song) => song.name === "誇り高きアイドル")?.performanceRanking.rank).toBe(
        4,
      );
      expect(
        songs
          .filter((song) => song.count === 0)
          .every((song) => song.performanceRanking.rank === 5),
      ).toBe(true);
      songs.forEach((song) => {
        expect(LivesForSong.parse(song).performanceRanking).toEqual(song.performanceRanking);
      });
    });

    it("披露履歴がない場合も登録された全楽曲を同率1位として集計する", () => {
      const songs = buildLivesForSongs([], new NaiveDate(2026, 2, 1));
      expect(songs).toHaveLength(ALL_SONGS.length);
      songs.forEach((song) => {
        expect(song.performanceRanking).toEqual({ rank: 1, songCount: ALL_SONGS.length });
      });
    });
  });

  describe("披露率", () => {
    it("ビルド日より前に開催済みの LIVE 枠を対象にする", () => {
      const events = [
        event("complete", "2026-01-10", [liveAct(["ファンサ"]), liveAct(["ユメムスビ"])]),
        event("repeated", "2026-01-11", [liveAct(["ファンサ", "ファンサ"])]),
        event("other", "2026-01-12", [liveAct(["ユメムスビ"])]),
        event("unrecorded", "2026-01-13", [liveAct([])]),
        event("no-acts", "2026-01-14", []),
        event("no-live", "2026-01-15", [liveAct(["ファンサ"], { types: ["TALK"] })]),
        event("only-talk", "2026-01-16", [liveAct([], { types: ["TALK"] }), liveAct(["ファンサ"])]),
        event("canceled", "2026-01-17", [liveAct(["ファンサ"])], "CANCELED"),
        event("rescheduled", "2026-01-18", [liveAct(["ファンサ"])], "RESCHEDULED"),
        event("withdrawn", "2026-01-19", [liveAct(["ファンサ"])], "WITHDRAWN"),
        event("today", "2026-02-01", [liveAct(["ファンサ"])]),
        event("future", "2026-02-02", [liveAct(["ファンサ"])]),
      ];

      expect(rateFor(events)).toEqual({ performedCount: 3, eventCount: 5 });
      const data = buildLivesForSongs(events, new NaiveDate(2026, 2, 1))[0];
      expect(LivesForSong.safeParse(data).success).toBe(true);
    });

    it("夜のセットリストが未記録でも、同じ公演を各曲の母数に含める", () => {
      const events = [
        event("partial", "2026-01-13", [
          liveAct(["ファンサ"], { title: "昼" }),
          liveAct([], { title: "夜" }),
        ]),
      ];

      const songs = buildLivesForSongs(events, new NaiveDate(2026, 2, 1));

      expect(songs.find((song) => song.name === "ファンサ")?.recentPerformanceRate).toEqual({
        performedCount: 1,
        eventCount: 1,
      });
      expect(songs.find((song) => song.name === "ユメムスビ")?.recentPerformanceRate).toEqual({
        performedCount: 0,
        eventCount: 1,
      });
    });

    it("対象となる直近20公演に絞り、同じ公演での複数回の披露は1公演として数える", () => {
      const events = Array.from({ length: 25 }, (_, index) =>
        event(`event-${index}`, `2026-01-${String(index + 1).padStart(2, "0")}`, [
          liveAct(index < 6 ? ["ファンサ", "ファンサ"] : ["ユメムスビ"]),
        ]),
      );

      expect(rateFor(events.toReversed())).toEqual({ performedCount: 1, eventCount: 20 });
    });

    it("対象公演がない場合は母数と披露した公演数を0にする", () => {
      expect(rateFor([])).toEqual({ performedCount: 0, eventCount: 0 });
    });

    it("コラボ披露だけの公演も母数に含め、対象曲のコラボ披露は分子から除外する", () => {
      const events = [
        event("collaboration-only", "2026-01-01", [liveAct(["[コラボ]ファンサ"])]),
        event("mixed", "2026-01-02", [liveAct(["ユメムスビ"]), liveAct(["[コラボ]ファンサ"])]),
        event("repertoire-song", "2026-01-03", [liveAct(["ファンサ"])]),
      ];

      const songs = buildLivesForSongs(events, new NaiveDate(2026, 2, 1));

      expect(songs.find((song) => song.name === "ファンサ")?.recentPerformanceRate).toEqual({
        performedCount: 1,
        eventCount: 3,
      });
    });

    it("中止・延期・辞退された LIVE 枠と LIVE 以外の枠は披露率の対象に含めない", () => {
      const events = [
        event("canceled-song", "2026-01-01", [
          liveAct(["ファンサ"], { status: "CANCELED" }),
          liveAct(["ユメムスビ"]),
        ]),
        event("canceled-empty", "2026-01-02", [
          liveAct([], { status: "CANCELED" }),
          liveAct(["ファンサ"]),
        ]),
        event("withdrawn", "2026-01-03", [liveAct(["ファンサ"], { status: "WITHDRAWN" })]),
        event("rescheduled", "2026-01-05", [liveAct(["ファンサ"], { status: "RESCHEDULED" })]),
        event("talk-song", "2026-01-04", [
          liveAct(["ファンサ"], { types: ["TALK"] }),
          liveAct(["ユメムスビ"]),
        ]),
      ];
      expect(rateFor(events)).toEqual({ performedCount: 1, eventCount: 3 });
    });
  });
});
