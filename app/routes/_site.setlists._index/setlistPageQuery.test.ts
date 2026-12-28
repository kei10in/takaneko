import { describe, expect, it } from "vitest";
import { AllStageCostumes } from "~/features/costumes/costumesStage.ts";
import { PerformedSongs } from "~/features/songs/songsFiltered.ts";
import {
  emptySetlistPageFilters,
  formatSetlistPageQuery,
  parseSetlistPageQuery,
  type SetlistPageQuery,
} from "./setlistPageQuery.ts";

describe("セットリストページのクエリ", () => {
  it("すべての条件を URL 経由で復元する", () => {
    const query: SetlistPageQuery = {
      text: "日本語 & ライブ",
      filters: {
        years: [2025, 2024],
        liveCategories: ["solo", "joint"],
        songSlug: PerformedSongs[0].slug,
        costumeSlug: AllStageCostumes[0].slug,
        firstPerformance: true,
        cameraCaptureAllowed: true,
        cover: true,
      },
      event: { kind: "slug", slug: "2025-01-01_昼公演 & 夜公演" },
      otherParams: [],
    };
    const formatted = formatSetlistPageQuery(query);
    const params = new URLSearchParams(formatted);
    expect(params.getAll("y")).toEqual(["2025", "2024"]);
    expect(params.getAll("t")).toEqual(["solo", "joint"]);
    expect(params.get("cover")).toBe("true");
    expect(params.get("first")).toBe("true");
    expect(params.get("capture")).toBe("true");
    expect(params.has("isCover")).toBe(false);
    expect(params.has("isFirstPerformance")).toBe(false);
    expect(params.get("event")).toBe("2025-01-01_昼公演 & 夜公演");
    expect(parseSetlistPageQuery(formatted)).toEqual(query);
  });

  it("既定値を省略し、クリアしても無関係なパラメーターを保持する", () => {
    const original = parseSetlistPageQuery(
      "?q=test&y=2025&t=solo&s=x&costume=y&cover=true&first=true&capture=true&ref=shared&ref=other",
    );
    const search = formatSetlistPageQuery({
      ...original,
      text: "",
      filters: emptySetlistPageFilters(),
    });
    expect(search).toBe("?ref=shared&ref=other");
    expect(parseSetlistPageQuery(search).filters).toEqual(emptySetlistPageFilters());
  });

  it("不正な選択肢と重複を無視し、true だけを有効にする", () => {
    const query = parseSetlistPageQuery(
      "?y=2025&y=invalid&y=2025&t=solo&t=all&t=invalid&t=solo&s=missing&costume=missing&cover=1&first=false&capture=1",
    );
    expect(query.filters).toEqual({
      ...emptySetlistPageFilters(),
      years: [2025],
      liveCategories: ["solo"],
    });
  });
});
