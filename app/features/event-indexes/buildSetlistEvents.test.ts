import { describe, expect, it } from "vitest";
import { makeAct, sourceEvent } from "~/features/setlists/testFixtures.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { buildSetlistEvents } from "./buildSetlistEvents.ts";

const today = new NaiveDate(2026, 1, 10);

describe("buildSetlistEvents", () => {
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

  it("excludes live events by status", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_canceled",
          date: "2026-01-01",
          liveType: "FESTIVAL",
          status: "CANCELED",
          acts: [makeAct(["Song E"])],
        }),
      ],
      today,
    );

    expect(events.map((event) => event.slug)).toEqual([]);
  });

  it("keeps separated acts under the same event", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_two_parts",
          date: "2026-01-01",
          liveType: "RELEASE_EVENT",
          acts: [
            makeAct(["Song A"], { title: "1 部 ミニライブ" }),
            makeAct(["Song B"], { title: "2 部 ミニライブ" }),
          ],
        }),
      ],
      today,
    );

    expect(events[0]?.acts.map((act) => act.title)).toEqual(["1 部 ミニライブ", "2 部 ミニライブ"]);
    expect(events[0]?.acts.map((act) => act.songCount)).toEqual([1, 1]);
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

  it("includes past live events without setlists", () => {
    const events = buildSetlistEvents(
      [
        sourceEvent({
          slug: "2026-01-01_missing",
          date: "2026-01-01",
          liveType: "FESTIVAL",
          acts: [],
        }),
      ],
      today,
    );

    const event = events[0];

    expect(event).toMatchObject({
      slug: "2026-01-01_missing",
      acts: [{ songCount: 0 }],
    });
    expect(event?.acts[0]?.hasFirstPerformance).toBeUndefined();
    expect(JSON.stringify(event)).not.toContain("noSetlist");
  });
});
