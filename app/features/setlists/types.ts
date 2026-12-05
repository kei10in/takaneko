import type { SetlistEvent } from "./searchData.ts";

export interface SetlistSearchResult {
  event: SetlistEvent;
  matchedActIndexes: number[];
}
