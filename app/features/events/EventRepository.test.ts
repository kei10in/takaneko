import fs from "node:fs";
import { assert, describe, expect, it } from "vitest";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { NaiveMonth } from "~/utils/datetime/NaiveMonth.ts";
import { EventRepository } from "./EventRepository.ts";
import { Events } from "./events.ts";

describe("EventRepository", () => {
  describe("selectEventModuleByMonth", () => {
    it("should return modules for the specified month", () => {
      const month = new NaiveMonth(2025, 7);
      const result = Events.selectEventModulesByMonth(month);

      const files = fs.readdirSync(`${import.meta.dirname}/2025/07`);

      expect(result.length).toBe(files.length);
    });
  });

  describe("selectEventModuleByDate", () => {
    it("should return modules for the specified date", () => {
      const date = new NaiveDate(2025, 8, 7);
      const result = Events.selectEventModulesByDate(date);

      expect(result).toEqual([
        expect.objectContaining({
          filename: "./2025/08/2025-08-07_3rd ファンミーティング 〜私たちの宣言式〜.ts",
        }),
      ]);
    });

    it("should return modules for the specified date", () => {
      const date = new NaiveDate(2025, 8, 5);
      const result = Events.selectEventModulesByDate(date);

      expect(result).toEqual([]);
    });
  });

  describe("selectEventModuleBySlug", () => {
    it("should return module for event file by slug", () => {
      const slug = "2025-08-13_NEO KASSEN 2025";
      const result = Events.selectEventModuleBySlug(slug);

      expect(result).toMatchObject({ filename: "./2025/08/2025-08-13_NEO KASSEN 2025.ts" });
    });

    it("should return undefined for invalid slug format 1", () => {
      const slug = "invalid slug format";
      const result = Events.selectEventModuleBySlug(slug);

      expect(result).toBeUndefined();
    });

    it("should return undefined for invalid slug format 2", () => {
      const slug = "prefix_invalid slug format";
      const result = Events.selectEventModuleBySlug(slug);

      expect(result).toBeUndefined();
    });
  });

  describe("importAdjacentEvents", () => {
    const repository = new EventRepository({
      "./2026/01/2026-01-03_最初の公演.ts": async () => ({
        meta: { summary: "最初の公演", category: "LIVE", date: "2026-01-03" },
        content: "",
      }),
      "./2025/12/2025-12-31_夜公演.ts": async () => ({
        meta: { summary: "夜公演", category: "LIVE", date: "2025-12-31", start: "19:00" },
        content: "",
      }),
      "./2025/12/2025-12-31_昼公演.ts": async () => ({
        meta: { summary: "昼公演", category: "LIVE", date: "2025-12-31", start: "12:00" },
        content: "",
      }),
    });

    it.each([
      ["2025-12-31_昼公演", undefined, "2025-12-31_夜公演"],
      ["2025-12-31_夜公演", "2025-12-31_昼公演", "2026-01-03_最初の公演"],
      ["2026-01-03_最初の公演", "2025-12-31_夜公演", undefined],
    ])("%s の前後を開始時刻順に探し、日付と年をまたげる", async (slug, previousSlug, nextSlug) => {
      const event = await repository.importEventModuleBySlug(slug);
      assert(event != undefined);

      const { previous, next } = await repository.importAdjacentEvents(event);

      expect(previous?.slug).toBe(previousSlug);
      expect(next?.slug).toBe(nextSlug);
    });
  });
});
