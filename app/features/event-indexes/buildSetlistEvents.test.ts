import { describe, expect, it } from "vitest";
import type { EventStatus } from "~/features/events/eventMeta.ts";
import { filterSetlistEvents } from "~/features/setlists/filterSetlistEvents.ts";
import { SetlistEvents } from "~/features/setlists/searchData.ts";
import { defaultSetlistSearchFilters } from "~/features/setlists/searchFilters.ts";
import { makeAct, sourceEvent } from "~/features/setlists/testFixtures.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { buildSetlistEvents } from "./buildSetlistEvents.ts";

const today = new NaiveDate(2026, 1, 10);

describe("buildSetlistEvents", () => {
  it("検索用のセットリストに曲ごとの出演メンバーを保持する", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_live",
          date: "2026-01-01",
          liveType: "SOLO",
          acts: [makeAct(["Song A (葉月紗蘭、東山恵里沙)", "Song B"])],
        }),
      ],
      today,
    );

    const [event] = SetlistEvents.parse(JSON.parse(JSON.stringify(events)));
    expect(event.acts[0].setlist).toMatchObject([
      {
        kind: "song",
        songTitle: "Song A",
        performers: [
          { kind: "takaneko", member: "葉月紗蘭" },
          { kind: "takaneko", member: "東山恵里沙" },
        ],
      },
      { kind: "song", songTitle: "Song B" },
    ]);
    expect(event.acts[0].setlist[1]).not.toHaveProperty("performers");
  });

  it("曲の出演者名と所属を、その曲がある枠の検索に使う", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "mixed",
          date: "2026-01-02",
          summary: "合同公演",
          liveType: "FESTIVAL",
          acts: [
            makeAct(["通常曲 (鈴木花)", "ユニット曲 (東山恵里沙)"]),
            {
              ...makeAct([]),
              setlist: [
                {
                  kind: "song",
                  index: 0,
                  section: "main",
                  songTitle: "共演曲",
                  performers: [
                    { kind: "artist", name: "TEAM SHACHI" },
                    { kind: "member", name: "Hanon", group: "ハコニワリリィ" },
                    { kind: "artist", name: "Kotoha" },
                    { kind: "member", name: "城月菜央", group: "高嶺のなでしこ" },
                    { kind: "takaneko" },
                    { kind: "takaneko", member: "葉月紗蘭" },
                    { kind: "artist", name: "高嶺のなでしこ" },
                  ],
                },
              ],
            },
            makeAct(["別枠曲"]),
          ],
        }),
        sourceEvent({
          slug: "event-name",
          date: "2026-01-01",
          summary: "高嶺のなでしこ定期公演",
          liveType: "SOLO",
          acts: [makeAct(["通常曲"])],
        }),
      ],
      today,
    );
    const [mixed] = events;
    expect(mixed.acts[1].searchText).toContain("hanon");
    expect(mixed.acts[1].searchText).not.toContain("高嶺のなでしこ");

    const search = (q: string) =>
      filterSetlistEvents(events, { ...defaultSetlistSearchFilters(), q });
    ["鈴木花", "東山恵里沙", "東山恵里沙 ユニット曲"].forEach((q) => {
      expect(search(q)).toMatchObject([{ event: { slug: "mixed" }, matchedActIndexes: [0] }]);
    });
    [
      "ｈａｎｏｎ",
      "Kotoha",
      "ハコニワリリィ",
      "team shachi",
      "TS",
      "城月菜央",
      "葉月紗蘭 共演曲",
    ].forEach((q) => {
      expect(search(q)).toMatchObject([{ event: { slug: "mixed" }, matchedActIndexes: [1] }]);
    });
    expect(search("葉月紗蘭 別枠曲")).toEqual([]);
    expect(search("高嶺のなでしこ")).toMatchObject([
      { event: { slug: "event-name" }, matchedActIndexes: [0] },
    ]);
  });

  it("keeps past live events and excludes future and non-live events", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_live",
          date: "2026-01-01",
          liveType: "SOLO",
          acts: [makeAct(["Song A"])],
        }),
        sourceEvent({
          slug: "2026-01-10_today",
          date: "2026-01-10",
          liveType: "SOLO",
          acts: [makeAct(["Song B"])],
        }),
        sourceEvent({
          slug: "2026-01-11_future",
          date: "2026-01-11",
          liveType: "SOLO",
          acts: [makeAct(["Song C"])],
        }),
        sourceEvent({
          slug: "2026-01-01_non_live",
          date: "2026-01-01",
          liveType: undefined,
          acts: [makeAct(["Song D"])],
        }),
      ],
      today,
    );

    expect(events.map((event) => event.slug)).toEqual(["2026-01-01_live"]);
  });

  it.each(["CANCELED", "RESCHEDULED", "WITHDRAWN"] satisfies EventStatus[])(
    "excludes %s live events",
    (status) => {
      const events = buildSetlistEvents(
        [
          sourceEvent({
            slug: "2026-01-01_live",
            date: "2026-01-01",
            liveType: "FESTIVAL",
            status,
            acts: [makeAct(["Song E"])],
          }),
        ],
        today,
      );

      expect(events).toEqual([]);
    },
  );

  it("excludes events whose registered acts contain no live performance", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_canceled_act",
          date: "2026-01-01",
          liveType: "FESTIVAL",
          acts: [{ ...makeAct(["Song E"]), status: "CANCELED" }],
        }),
        sourceEvent({
          slug: "2026-01-01_talk_act",
          date: "2026-01-01",
          liveType: "FESTIVAL",
          acts: [{ ...makeAct([]), types: ["TALK"] }],
        }),
      ],
      today,
    );

    expect(events.map((event) => event.slug)).toEqual([]);
  });

  it("keeps each performed live act and its song count under the same event", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_two_parts",
          date: "2026-01-01",
          liveType: "RELEASE_EVENT",
          acts: [
            makeAct(["Song A"], { title: "1 部 ミニライブ" }),
            makeAct(["Song B", "[Cover: mona]Song C"], { title: "2 部 ミニライブ" }),
            { ...makeAct(["Song D"]), status: "CANCELED" },
            { ...makeAct(["Song D"]), status: "RESCHEDULED" },
            { ...makeAct(["Song D"]), status: "WITHDRAWN" },
            { ...makeAct(["Song D"]), types: ["TALK"] },
          ],
        }),
      ],
      today,
    );

    expect(events).toMatchObject([
      {
        actCount: 2,
        acts: [
          { title: "1 部 ミニライブ", songCount: 1 },
          { title: "2 部 ミニライブ", songCount: 2 },
        ],
      },
    ]);
  });

  it("includes performed live and collaboration acts in setlist search and stage counts", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_mixed",
          date: "2026-01-01",
          liveType: "FESTIVAL",
          acts: [
            makeAct(["Live Song"]),
            { ...makeAct(["Collaboration Song"]), types: ["COLLABORATION LIVE"] },
            {
              ...makeAct(["Canceled Song"]),
              types: ["COLLABORATION LIVE"],
              status: "CANCELED",
            },
          ],
        }),
        sourceEvent({
          slug: "2026-01-02_collaboration_only",
          date: "2026-01-02",
          liveType: "FESTIVAL",
          acts: [{ ...makeAct(["Collaboration Song"]), types: ["COLLABORATION LIVE"] }],
        }),
        sourceEvent({
          slug: "2026-01-03_both_types",
          date: "2026-01-03",
          liveType: "FESTIVAL",
          acts: [{ ...makeAct(["Collaboration Song"]), types: ["LIVE", "COLLABORATION LIVE"] }],
        }),
      ],
      today,
    );

    expect(events).toMatchObject([
      {
        slug: "2026-01-03_both_types",
        actCount: 1,
        acts: [{ songTitles: ["Collaboration Song"] }],
      },
      {
        slug: "2026-01-02_collaboration_only",
        actCount: 1,
        acts: [{ songTitles: ["Collaboration Song"] }],
      },
      {
        slug: "2026-01-01_mixed",
        actCount: 2,
        acts: [{ songTitles: ["Live Song"] }, { songTitles: ["Collaboration Song"] }],
      },
    ]);
    const filters = defaultSetlistSearchFilters();
    expect(filterSetlistEvents(events, { ...filters, q: "Live Song" })).toMatchObject([
      { event: { slug: "2026-01-01_mixed" }, matchedActIndexes: [0] },
    ]);
    expect(filterSetlistEvents(events, { ...filters, q: "Collaboration Song" })).toMatchObject([
      { event: { slug: "2026-01-03_both_types" }, matchedActIndexes: [0] },
      { event: { slug: "2026-01-02_collaboration_only" }, matchedActIndexes: [0] },
      { event: { slug: "2026-01-01_mixed" }, matchedActIndexes: [1] },
    ]);
  });

  it("marks acts that include first performance songs", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_first_performance",
          date: "2026-01-01",
          liveType: "SOLO",
          acts: [makeAct(["Song A", "[初披露]Song B"])],
        }),
      ],
      today,
    );

    expect(events).toMatchObject([
      {
        slug: "2026-01-01_first_performance",
        acts: [{ hasFirstPerformance: true }],
      },
    ]);
  });

  it("collects every costume worn during an act", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_multiple_costumes",
          date: "2026-01-01",
          liveType: "SOLO",
          acts: [makeAct(["衣装: Costume A, Costume B", "Song A"])],
        }),
      ],
      today,
    );

    expect(events[0]?.acts[0]?.costumeNames).toEqual(["Costume A", "Costume B"]);
  });

  it("omits derived event flags and counts", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_normal",
          date: "2026-01-01",
          liveType: "SOLO",
          acts: [makeAct(["Song A"])],
        }),
      ],
      today,
    );

    const event = events[0];
    const eventJson = JSON.stringify(event);

    expect(event?.slug).toBe("2026-01-01_normal");
    expect(event?.acts[0]?.songCount).toBe(1);
    expect(event?.acts[0]?.hasFirstPerformance).toBeUndefined();
    expect(Object.hasOwn(event ?? {}, "songCount")).toBe(false);
    expect(Object.hasOwn(event ?? {}, "noSetlist")).toBe(false);
    expect(Object.hasOwn(event ?? {}, "incompleteSetlist")).toBe(false);
    expect(eventJson).not.toContain("noSetlist");
    expect(eventJson).not.toContain("incompleteSetlist");
    expect(eventJson).not.toContain("hasFirstPerformance");
  });

  it("keeps act song counts for registered and missing setlists", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_incomplete",
          date: "2026-01-01",
          liveType: "RELEASE_EVENT",
          acts: [
            makeAct(["Song A"], { title: "1 部 ミニライブ" }),
            makeAct([], { title: "2 部 ミニライブ" }),
          ],
        }),
      ],
      today,
    );

    expect(events).toMatchObject([
      {
        slug: "2026-01-01_incomplete",
        acts: [{ songCount: 1 }, { songCount: 0 }],
      },
    ]);
    expect(JSON.stringify(events[0])).not.toContain("incompleteSetlist");
  });

  it("lists past live events newest first, including when acts or songs are missing", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_missing",
          date: "2026-01-01",
          liveType: "FESTIVAL",
          acts: [],
        }),
        sourceEvent({
          slug: "2026-01-02_missing_songs",
          date: "2026-01-02",
          liveType: "SOLO",
          acts: [makeAct([])],
        }),
      ],
      today,
    );

    expect(events).toMatchObject([
      { slug: "2026-01-02_missing_songs", actCount: 1, acts: [{ songCount: 0 }] },
      { slug: "2026-01-01_missing", actCount: 0, acts: [{ songCount: 0 }] },
    ]);
    expect(events[1]?.acts[0]?.hasFirstPerformance).toBeUndefined();
    expect(JSON.stringify(events[1])).not.toContain("noSetlist");
  });
});
