import {
  liveCategories as liveCategoryDefinitions,
  type LiveCategory,
} from "~/features/events/LiveCategory.ts";
import { hasCameraCaptureAllowedSong } from "~/features/events/setlist.ts";
import type { SetlistAct, SetlistEvent } from "./searchData.ts";
import { containsAllTokens, searchTokens } from "./searchText.ts";

export interface SetlistSearchCriteria {
  query?: string;
  years?: readonly number[];
  liveCategories?: readonly LiveCategory[];
  songTitle?: string;
  costumeName?: string;
  firstPerformance?: boolean;
  cameraCaptureAllowed?: boolean;
  cover?: boolean;
}

interface SetlistSearchResult {
  event: SetlistEvent;
  matchedActIndexes: number[];
}

export const filterSetlistEvents = (
  events: SetlistEvent[],
  {
    query = "",
    years = [],
    liveCategories = [],
    songTitle,
    costumeName,
    firstPerformance,
    cameraCaptureAllowed,
    cover,
  }: SetlistSearchCriteria,
): SetlistSearchResult[] => {
  const tokens = searchTokens(query);

  return events.flatMap((event): SetlistSearchResult[] => {
    if (years.length > 0 && !years.some((year) => event.date.startsWith(`${year}-`))) {
      return [];
    }

    if (
      liveCategories.length > 0 &&
      !liveCategories.some((category) => matchesLiveTypeFilter(category, event))
    ) {
      return [];
    }

    const eventMatchesQuery =
      tokens.length == 0 || containsAllTokens(event.eventSearchText, tokens);
    const matchedActIndexes = event.acts.flatMap((act, index) => {
      if (
        !matchesSongAndCostumeFilters(songTitle, costumeName, act) ||
        (firstPerformance && !act.hasFirstPerformance) ||
        (cameraCaptureAllowed && !hasCameraCaptureAllowedSong(act.setlist)) ||
        (cover && !hasCoverSong(act))
      ) {
        return [];
      }

      const combinedSearchText = `${event.eventSearchText} ${act.searchText}`;
      const actMatchesQuery = eventMatchesQuery || containsAllTokens(combinedSearchText, tokens);
      if (!actMatchesQuery) {
        return [];
      }

      return [index];
    });

    if (matchedActIndexes.length == 0) {
      return [];
    }

    return [{ event, matchedActIndexes }];
  });
};

const matchesLiveTypeFilter = (category: LiveCategory, event: SetlistEvent): boolean =>
  liveCategoryDefinitions[category].liveTypes.includes(event.liveType);

const matchesSongAndCostumeFilters = (
  songTitle: string | undefined,
  costumeName: string | undefined,
  act: SetlistAct,
): boolean => {
  if (songTitle == undefined) {
    return costumeName == undefined || act.costumeNames.includes(costumeName);
  }

  if (costumeName == undefined) {
    return act.songTitles.includes(songTitle);
  }

  return act.setlist.some(
    (segment) =>
      segment.kind == "song" &&
      segment.songTitle == songTitle &&
      segment.costumeNames?.includes(costumeName),
  );
};

const hasCoverSong = (act: SetlistAct): boolean =>
  act.setlist.some((segment) => segment.kind == "song" && segment.performanceType === "cover");
