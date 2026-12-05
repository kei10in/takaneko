import { describe, expect, it } from "vitest";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { Events } from "../../../scripts/lib/events.ts";
import { makeLivesForCostumes } from "./costumeActivities.ts";

const snapshotFor = (name: string) => `./__snapshots__/costumeActivities.test.ts-${name}.snap`;
const today = new NaiveDate(2026, 1, 1);

describe("makeLivesForCostumes", () => {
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
