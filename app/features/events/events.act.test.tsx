import { describe, expect, it } from "vitest";
import { Events } from "./events.ts";

describe("all act items", async () => {
  const allEvents = await Events.importAllEventModules();
  const allEventsWithMultipleActs = allEvents.filter((event) => event.meta.acts.length > 1);

  describe.each(allEventsWithMultipleActs.map((e) => [e.filename, e]))("event: %s", (_, event) => {
    it("should have only one untitled act", () => {
      const untitledActs = event.meta.acts.filter((act) => !act.title);
      expect(untitledActs.length).toBeLessThanOrEqual(1);
    });
  });
});
