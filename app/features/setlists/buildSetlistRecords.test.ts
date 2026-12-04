import { describe, expect, it } from "vitest";
import { Act } from "~/features/events/act.ts";
import type { EventMeta } from "~/features/events/eventMeta.ts";
import type { EventModule } from "~/features/events/eventModule.ts";
import { makeEventMetaForTest } from "~/features/events/testUtils.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { buildSetlistRecords } from "./buildSetlistRecords.ts";

const today = new NaiveDate(2026, 2, 1);
const song = "ファンサ";
const costume = "アンチファン衣装";
const live = Act.parse({ types: ["LIVE"], setlist: [`衣装: ${costume}`, song] });

const sourceEvent = (slug: string, meta: Partial<EventMeta> = {}): EventModule => ({
  slug,
  filename: `${slug}.ts`,
  meta: makeEventMetaForTest({
    summary: slug,
    date: "2026-01-01",
    region: "大阪",
    acts: [live],
    ...meta,
  }),
  Content: () => null,
});

describe("buildSetlistRecords", () => {
  it("ライブ枠ごとに曲順と衣装・会場情報を記録し、カバーも掲載する", () => {
    const liveEvent = sourceEvent("held", {
      acts: [
        { ...live, title: "昼" },
        Act.parse({
          title: "夜",
          types: ["LIVE"],
          setlist: [`衣装: ${costume}`, song, `[Cover: mona]${song}`],
        }),
      ],
    });

    const records = buildSetlistRecords([liveEvent], today);

    expect(records.map(({ event, act, order, song: title }) => [event, act, order, title])).toEqual(
      [
        ["held", "昼", 1, song],
        ["held", "夜", 1, song],
        ["held", "夜", 2, song],
      ],
    );
    expect(records[0]).toMatchObject({
      section: "main",
      costume,
      date: "2026-01-01",
      region: "大阪",
      location: "",
    });
  });

  it("前日までに実施されたライブ枠の曲だけを掲載する", () => {
    const events = [
      sourceEvent("held", {
        acts: [
          { ...live, title: "昼" },
          { ...live, title: "中止", status: "CANCELED" },
          { ...live, title: "延期", status: "RESCHEDULED" },
          { ...live, title: "辞退", status: "WITHDRAWN" },
          { ...live, title: "トーク", types: ["TALK"] },
        ],
      }),
      sourceEvent("session", {
        category: "STREAMING",
        acts: [{ ...live, types: ["MUSIC SESSION"] }],
      }),
      sourceEvent("canceled", { status: "CANCELED" }),
      sourceEvent("rescheduled", { status: "RESCHEDULED" }),
      sourceEvent("withdrawn", { status: "WITHDRAWN" }),
      sourceEvent("today", { date: "2026-02-01" }),
      sourceEvent("future", { date: "2026-02-02" }),
      sourceEvent("unknown-stages", { acts: [] }),
      sourceEvent("unknown-setlist", { acts: [{ ...live, setlist: [] }] }),
    ];

    const records = buildSetlistRecords(events, today);

    expect(records.map(({ event, act, song: title }) => [event, act, title])).toEqual([
      ["held", "昼", song],
    ]);
  });
});
