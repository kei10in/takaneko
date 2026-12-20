import { describe, expect, it } from "vitest";
import { buildSetlistEvents } from "~/features/event-indexes/buildSetlistEvents.ts";
import { LiveType, LiveTypeEnum } from "~/features/events/EventType.ts";
import type { LiveCategory } from "~/features/events/LiveCategory.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { Events } from "../../../scripts/lib/events.ts";
import { filterSetlistEvents } from "./filterSetlistEvents.ts";
import { SetlistLiveFilters, SetlistSearchFilters } from "./searchFilters.ts";
import { readSetlistSearchParams } from "./searchParams.ts";
import { makeAct, sourceEvent } from "./testFixtures.ts";

const today = new NaiveDate(2026, 1, 10);

describe("filterSetlistEvents", () => {
  // 種類を追加した際は分類の判断を必須にし、実際の検索結果との一致をテストする。
  const expectedFilters = {
    [LiveType.SOLO]: "solo",
    [LiveType.HOSTED]: "hosted",
    [LiveType.JOINT]: "joint",
    [LiveType.GUEST]: "event-live",
    [LiveType.FESTIVAL]: "joint",
    [LiveType.INVITED_SOLO]: "event-live",
    [LiveType.EVENT_LIVE]: "event-live",
    [LiveType.RELEASE_EVENT]: "release-event",
  } satisfies Record<LiveType, LiveCategory>;

  it.each(LiveTypeEnum.options)("%s は「すべて」と対応する種類で検索できる", (liveType) => {
    const items = buildSetlistEvents(
      [
        sourceEvent({
          slug: `2026-01-01_${liveType}`,
          date: "2026-01-01",
          liveType,
          acts: [makeAct(["Song A"])],
        }),
      ],
      today,
    );
    const matchingFilters = SetlistLiveFilters.filter(({ name }) => {
      const selected = readSetlistSearchParams(new URLSearchParams({ t: name }));
      return filterSetlistEvents(items, selected).length === 1;
    });
    expect(matchingFilters.map((filter) => filter.name)).toEqual([
      "all",
      expectedFilters[liveType],
    ]);
  });

  it("finds the performances wearing the A World in Our Colors costume", async () => {
    const sourceEvents = await Events.importAllEventModules();
    const events = buildSetlistEvents(sourceEvents, new NaiveDate(2026, 10, 21));
    const result = filterSetlistEvents(events, filters({ costume: "A World in Our Colors 衣装" }));

    expect(result).toHaveLength(9);
    expect(result.reduce((count, event) => count + event.matchedActIndexes.length, 0)).toBe(13);
  });

  const events = buildSetlistEvents(
    [
      sourceEvent({
        slug: "2026-01-01_festival",
        date: "2026-01-01",
        summary: "TOKYO IDOL FESTIVAL",
        liveType: "FESTIVAL",
        region: "東京",
        location: "お台場",
        acts: [
          makeAct(
            [
              "衣装: アンチファン衣装",
              "Song A",
              "[Cover: mona]ファンサ",
              "衣装: 見上げるたびに、恋をする。衣装",
              "Song B",
            ],
            { title: "SMILE GARDEN" },
          ),
          makeAct(["ファンサ"], { title: "HOT STAGE" }),
        ],
      }),
      sourceEvent({
        slug: "2025-12-24_solo",
        date: "2025-12-24",
        summary: "Christmas Party",
        keywords: ["クリパ"],
        liveType: "SOLO",
        region: "大阪",
        location: "なんば",
        acts: [makeAct(["衣装: 見上げるたびに、恋をする。衣装", "[初披露]Song D"])],
      }),
      sourceEvent({
        slug: "2025-12-01_missing",
        date: "2025-12-01",
        summary: "Missing Live",
        liveType: "JOINT",
        acts: [],
      }),
    ],
    today,
  );

  it("matches multiple normalized search tokens with AND semantics", () => {
    const result = filterSetlistEvents(events, filters({ q: "tif　song a" }));

    expect(result.map(({ event }) => event.slug)).toEqual(["2026-01-01_festival"]);
    expect(result[0]?.matchedActIndexes).toEqual([0]);
  });

  it("searches event names, act names, locations, regions, songs, and costumes", () => {
    expect(filterSetlistEvents(events, filters({ q: "christmas" }))).toHaveLength(1);
    expect(filterSetlistEvents(events, filters({ q: "クリパ" }))).toHaveLength(1);
    expect(filterSetlistEvents(events, filters({ q: "hot stage" }))).toHaveLength(1);
    expect(filterSetlistEvents(events, filters({ q: "なんば" }))).toHaveLength(1);
    expect(filterSetlistEvents(events, filters({ q: "東京" }))).toHaveLength(1);
    expect(filterSetlistEvents(events, filters({ q: "ファンサ" }))).toHaveLength(1);
    expect(filterSetlistEvents(events, filters({ q: "アンチファン衣装" }))).toHaveLength(1);
  });

  it("filters by year, live type, song, and costume", () => {
    expect(filterSetlistEvents(events, filters({ year: ["2025"] })).map(toSlug)).toEqual([
      "2025-12-24_solo",
      "2025-12-01_missing",
    ]);
    expect(filterSetlistEvents(events, filters({ year: ["2025", "2026"] })).map(toSlug)).toEqual([
      "2026-01-01_festival",
      "2025-12-24_solo",
      "2025-12-01_missing",
    ]);
    expect(filterSetlistEvents(events, filters({ type: ["solo"] })).map(toSlug)).toEqual([
      "2025-12-24_solo",
    ]);
    expect(filterSetlistEvents(events, filters({ type: ["joint"] })).map(toSlug)).toEqual([
      "2026-01-01_festival",
      "2025-12-01_missing",
    ]);
    expect(filterSetlistEvents(events, filters({ type: ["solo", "joint"] })).map(toSlug)).toEqual([
      "2026-01-01_festival",
      "2025-12-24_solo",
      "2025-12-01_missing",
    ]);
    expect(filterSetlistEvents(events, filters({ song: "ファンサ" })).map(toSlug)).toEqual([
      "2026-01-01_festival",
    ]);
    expect(
      filterSetlistEvents(events, filters({ costume: "アンチファン衣装" })).map(toSlug),
    ).toEqual(["2026-01-01_festival"]);
    expect(
      filterSetlistEvents(events, filters({ costume: "見上げるたびに恋をする衣装" })).map(toSlug),
    ).toEqual(["2026-01-01_festival", "2025-12-24_solo"]);
    expect(filterSetlistEvents(events, filters({ isFirstPerformance: true })).map(toSlug)).toEqual([
      "2025-12-24_solo",
    ]);
    expect(filterSetlistEvents(events, filters({ isCover: true })).map(toSlug)).toEqual([
      "2026-01-01_festival",
    ]);
  });

  it("matches costume and song filters against the same song segment", () => {
    expect(
      filterSetlistEvents(events, filters({ song: "ファンサ", costume: "アンチファン衣装" })).map(
        toSlug,
      ),
    ).toEqual(["2026-01-01_festival"]);
    expect(
      filterSetlistEvents(
        events,
        filters({ song: "ファンサ", costume: "見上げるたびに恋をする衣装" }),
      ).map(toSlug),
    ).toEqual([]);
  });

  it("finds covers performed with a guest using the cover filter", () => {
    const guestEvents = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_guest",
          date: "2026-01-01",
          liveType: "JOINT",
          acts: [
            makeAct(["[feat] Song A (高嶺のなでしこ、Guest Artist)"]),
            makeAct(["[Cover][feat] Song B (高嶺のなでしこ、Guest Artist)"]),
          ],
        }),
      ],
      today,
    );

    const result = filterSetlistEvents(guestEvents, filters({ isCover: true }));

    expect(result.map(toSlug)).toEqual(["2026-01-01_guest"]);
    expect(result[0]?.matchedActIndexes).toEqual([1]);
  });
});

const filters = (input: Partial<SetlistSearchFilters>): SetlistSearchFilters => {
  return {
    q: input.q ?? "",
    year: input.year ?? [],
    type: input.type ?? [],
    song: input.song ?? "",
    costume: input.costume ?? "",
    isFirstPerformance: input.isFirstPerformance ?? false,
    isCameraCaptureAllowed: input.isCameraCaptureAllowed ?? false,
    isCover: input.isCover ?? false,
  };
};

const toSlug = ({ event }: { event: { slug: string } }): string => {
  return event.slug;
};
