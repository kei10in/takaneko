import { describe, expect, it } from "vitest";
import { makeEventMetaForTest } from "~/features/events/testUtils.ts";
import { makeAct, sourceEvent } from "~/features/setlists/testFixtures.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { Events } from "../../../scripts/lib/events.ts";
import { makeLivesForCostumes } from "./costumeActivities.ts";

const snapshotFor = (name: string) => `./__snapshots__/costumeActivities.test.ts-${name}.snap`;
const today = new NaiveDate(2026, 1, 1);

describe("makeLivesForCostumes", () => {
  it("実施されたライブ枠を着用回数に数え、特典会の着用は別の履歴に記録する", () => {
    const costume = "アンチファン衣装";
    const setlist = [`衣装: ${costume}`];
    const result = makeLivesForCostumes(
      [
        sourceEvent({
          slug: "held-live",
          date: "2025-12-29",
          liveType: "SOLO",
          acts: [
            makeAct(setlist, { title: "昼" }),
            makeAct(setlist, { title: "夜" }),
            { ...makeAct(setlist), status: "CANCELED" },
            { ...makeAct(setlist), types: ["TALK"] },
          ],
        }),
        sourceEvent({
          slug: "withdrawn-live",
          date: "2025-12-30",
          liveType: "SOLO",
          status: "WITHDRAWN",
          acts: [makeAct(setlist)],
        }),
        sourceEvent({
          slug: "todays-live",
          date: "2026-01-01",
          liveType: "SOLO",
          acts: [makeAct(setlist)],
        }),
        {
          slug: "meet-and-greet",
          filename: "meet-and-greet.ts",
          meta: makeEventMetaForTest({ category: "MEET_AND_GREET", date: "2025-12-31", costume }),
          Content: () => null,
        },
      ],
      today,
    );

    expect(result.find(({ costumeName }) => costumeName === costume)).toMatchObject({
      count: 2,
      lives: [{ event: { slug: "held-live" }, acts: [{ actTitle: "昼" }, { actTitle: "夜" }] }],
      meetAndGreets: [{ event: { slug: "meet-and-greet" } }],
    });
  });

  it("同じライブ枠に複数回登場する衣装を1回だけ数える", () => {
    const firstCostume = "アンチファン衣装";
    const secondCostume = "美しく生きろ衣装";
    const result = makeLivesForCostumes(
      [
        sourceEvent({
          slug: "held-live",
          date: "2025-12-29",
          liveType: "SOLO",
          acts: [
            makeAct(
              [
                `衣装: ${firstCostume}`,
                "Song A",
                `衣装: ${secondCostume}`,
                "Song B",
                "セクション: コラボ",
                `衣装: ${firstCostume}, ${secondCostume}`,
                "Song C",
              ],
              { title: "昼" },
            ),
          ],
        }),
      ],
      today,
    );

    [firstCostume, secondCostume].forEach((name) => {
      expect(result.find(({ costumeName }) => costumeName === name)).toMatchObject({
        count: 1,
        lives: [{ event: { slug: "held-live" }, acts: [{ actTitle: "昼" }] }],
      });
    });
  });

  it("should create a list of 2022 events", async () => {
    const events = await Events.importAllEventModules();
    const events2022 = events.filter((event) => event.meta.date.startsWith("2022"));

    const result = makeLivesForCostumes(events2022, today).filter((x) => x.count > 0);
    await expect(result).toMatchFileSnapshot(snapshotFor("costume-activities-2022"));
  });

  it("should create a list of 2023 events", async () => {
    const events = await Events.importAllEventModules();
    const events2023 = events.filter((event) => event.meta.date.startsWith("2023"));

    const result = makeLivesForCostumes(events2023, today).filter((x) => x.count > 0);
    await expect(result).toMatchFileSnapshot(snapshotFor("costume-activities-2023"));
  });

  it("should create a list of 2024 events", async () => {
    const events = await Events.importAllEventModules();
    const events2024 = events.filter((event) => event.meta.date.startsWith("2024"));

    const result = makeLivesForCostumes(events2024, today).filter((x) => x.count > 0);
    await expect(result).toMatchFileSnapshot(snapshotFor("costume-activities-2024"));
  });

  it("should create a list of 2025 events", async () => {
    const events = await Events.importAllEventModules();
    const events2025 = events.filter((event) => event.meta.date.startsWith("2025"));

    const result = makeLivesForCostumes(events2025, today).filter((x) => x.count > 0);
    await expect(result).toMatchFileSnapshot(snapshotFor("costume-activities-2025"));
  });
});
