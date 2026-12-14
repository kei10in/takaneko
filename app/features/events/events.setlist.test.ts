import path from "node:path";
import { describe, expect, it } from "vitest";
import { AllCostumeNames } from "../costumes/costumeNames.ts";
import { Act, ActType } from "./act.ts";
import { Events } from "./events.ts";

describe("all setlist items", async () => {
  const allEvents = await Events.importAllEventModules();

  const allSetlistItems = allEvents.flatMap((e) =>
    e.meta.acts?.flatMap((r) => r.setlist).map((item) => ({ item, slug: e.slug, event: e })),
  );

  it("should not contain non-song items labeled as songs", () => {
    const badItems = allSetlistItems
      .filter(({ item }) => {
        if (item.kind !== "song") {
          return false;
        }

        return (
          item.songTitle.startsWith("MC") ||
          item.songTitle.startsWith("企画") ||
          item.songTitle.startsWith("衣装") ||
          item.songTitle.startsWith("影ナレ")
        );
      })
      .map(({ slug }) => path.basename(slug));

    if (badItems.length > 0) {
      throw new Error(
        `Found ${badItems.length} non-song items incorrectly labeled as songs:\n${badItems
          .map((slug) => `- ${slug}`)
          .join("\n")}`,
      );
    }
  });

  it("should have known costume names", () => {
    const badItems = allSetlistItems
      .filter(({ item }) => {
        if (item.kind !== "costume") {
          return false;
        }

        const isKnown = item.costumeNames.every((costumeName) =>
          AllCostumeNames.includes(costumeName),
        );

        return !isKnown;
      })
      .map(({ slug }) => path.basename(slug));

    if (badItems.length > 0) {
      throw new Error(
        `Found ${badItems.length} costumes with unknown names:\n${badItems
          .map((slug) => `- ${slug}`)
          .join("\n")}`,
      );
    }
  });
});

describe("all events with setlist", async () => {
  const allEvents = await Events.importAllEventModules();

  it("should have liveType", () => {
    const eventsWithLiveSetlist = allEvents.filter((e) =>
      e.meta.acts.some(
        (act) =>
          act.setlist.length > 0 &&
          (act.types.includes(ActType.LIVE) || act.types.includes(ActType["COLLABORATION LIVE"])),
      ),
    );
    const badEvents = eventsWithLiveSetlist.filter((e) => e.meta.liveType === undefined);

    if (badEvents.length > 0) {
      const message = `Found ${badEvents.length} events without liveType:\n${badEvents
        .map((e) => `- ${path.basename(e.slug)}`)
        .join("\n")}`;
      throw new Error(message);
    }
  });

  it("should classify every act with a setlist as LIVE, COLLABORATION LIVE, or MUSIC SESSION", () => {
    const eventsWithBadActs = allEvents.flatMap((event) =>
      event.meta.acts.filter((act) => !isValidAct(act)).map(() => path.basename(event.slug)),
    );

    expect(eventsWithBadActs).toEqual([]);
  });
});

const isValidAct = (act: Act) => {
  if (act.setlist.length == 0) {
    return true;
  }
  return [ActType.LIVE, ActType["COLLABORATION LIVE"], ActType["MUSIC SESSION"]].some((type) =>
    act.types.includes(type),
  );
};
