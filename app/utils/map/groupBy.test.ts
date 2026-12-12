import { describe, expect, it } from "vitest";
import { groupBy } from "./groupBy.ts";

describe("groupBy", () => {
  it("グループはキーの初出順、グループ内の要素は入力順に並べる", () => {
    const groups = groupBy([3, 2, 1, 4], (n) => n % 2);
    expect([...groups]).toEqual([
      [1, [3, 1]],
      [0, [2, 4]],
    ]);
  });

  it("数値と同じ文字列を別のキーとして扱う", () => {
    const groups = groupBy(["0", 0, "0"], (item) => item);
    expect(groups.get("0")).toEqual(["0", "0"]);
    expect(groups.get(0)).toEqual([0]);
  });

  it("Set の反復順に添字を渡し、オブジェクトをキーとして保持する", () => {
    const keys = [{}, {}];
    const groups = groupBy(new Set(["A", "B", "C"]), (_, index) => keys[index % 2]);
    expect(groups.get(keys[0])).toEqual(["A", "C"]);
    expect(groups.get(keys[1])).toEqual(["B"]);
  });
});
