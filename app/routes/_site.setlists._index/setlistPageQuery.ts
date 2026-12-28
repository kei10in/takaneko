import { AllStageCostumes } from "~/features/costumes/costumesStage.ts";
import { LiveCategoryEnum, type LiveCategory } from "~/features/events/LiveCategory.ts";
import type { SetlistSearchCriteria } from "~/features/setlists/filterSetlistEvents.ts";
import { PerformedSongs } from "~/features/songs/songsFiltered.ts";

export interface SetlistPageFilters {
  years: number[];
  liveCategories: LiveCategory[];
  songSlug: string;
  costumeSlug: string;
  firstPerformance: boolean;
  cameraCaptureAllowed: boolean;
  cover: boolean;
}

export type SetlistEventParam =
  { kind: "omitted" } | { kind: "invalid" } | { kind: "slug"; slug: string };

export interface SetlistPageQuery {
  text: string;
  filters: SetlistPageFilters;
  otherParams: [string, string][];
  event: SetlistEventParam;
}

const keys = {
  query: "q",
  years: "y",
  liveCategories: "t",
  songSlug: "s",
  costumeSlug: "costume",
  firstPerformance: "first",
  cameraCaptureAllowed: "capture",
  cover: "cover",
  event: "event",
};
const knownKeys = new Set(Object.values(keys));

const firstYear = 2022;
export const SetlistYears = Array.from(
  { length: new Date().getFullYear() - firstYear + 1 },
  (_, index) => firstYear + index,
).toReversed();
const yearByParam = new Map(SetlistYears.map((year) => [String(year), year]));
const songTitlesBySlug = new Map(PerformedSongs.map(({ slug, name }) => [slug, name]));
const costumeNamesBySlug = new Map(AllStageCostumes.map(({ slug, name }) => [slug, name]));

export const emptySetlistPageFilters = (): SetlistPageFilters => ({
  years: [],
  liveCategories: [],
  songSlug: "",
  costumeSlug: "",
  firstPerformance: false,
  cameraCaptureAllowed: false,
  cover: false,
});

export const parseSetlistPageQuery = (search: string): SetlistPageQuery => {
  const params = new URLSearchParams(search);
  const songSlug = params.get(keys.songSlug) ?? "";
  const costumeSlug = params.get(keys.costumeSlug) ?? "";
  const eventSlug = params.get(keys.event);

  return {
    text: params.get(keys.query) ?? "",
    filters: {
      years: [...new Set(params.getAll(keys.years))].flatMap((value) => {
        const year = yearByParam.get(value);
        return year == undefined ? [] : [year];
      }),
      liveCategories: [...new Set(params.getAll(keys.liveCategories))].flatMap((value) => {
        const result = LiveCategoryEnum.safeParse(value);
        return result.success ? [result.data] : [];
      }),
      songSlug: songTitlesBySlug.has(songSlug) ? songSlug : "",
      costumeSlug: costumeNamesBySlug.has(costumeSlug) ? costumeSlug : "",
      firstPerformance: params.get(keys.firstPerformance) === "true",
      cameraCaptureAllowed: params.get(keys.cameraCaptureAllowed) === "true",
      cover: params.get(keys.cover) === "true",
    },
    otherParams: [...params].filter(([key]) => !knownKeys.has(key)),
    event:
      eventSlug == null
        ? { kind: "omitted" }
        : eventSlug.trim() == ""
          ? { kind: "invalid" }
          : { kind: "slug", slug: eventSlug },
  };
};

export const formatSetlistPageQuery = ({
  text,
  filters,
  otherParams,
  event,
}: SetlistPageQuery): string => {
  const params = new URLSearchParams();
  const filterParams = {
    [keys.query]: text,
    [keys.years]: filters.years,
    [keys.liveCategories]: filters.liveCategories,
    [keys.songSlug]: filters.songSlug,
    [keys.costumeSlug]: filters.costumeSlug,
    [keys.firstPerformance]: filters.firstPerformance,
    [keys.cameraCaptureAllowed]: filters.cameraCaptureAllowed,
    [keys.cover]: filters.cover,
  };
  Object.entries(filterParams).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, String(item)));
    } else if (value !== "" && value !== false) {
      params.set(key, String(value));
    }
  });
  otherParams.forEach(([key, value]) => params.append(key, value));
  if (event.kind != "omitted") {
    params.set(keys.event, event.kind == "slug" ? event.slug : "");
  }
  const search = params.toString();
  return search == "" ? "" : `?${search}`;
};

export const toSetlistSearchCriteria = (
  filters: SetlistPageFilters,
  query: string,
): SetlistSearchCriteria => ({
  query,
  years: filters.years,
  liveCategories: filters.liveCategories,
  songTitle: songTitlesBySlug.get(filters.songSlug),
  costumeName: costumeNamesBySlug.get(filters.costumeSlug),
  firstPerformance: filters.firstPerformance,
  cameraCaptureAllowed: filters.cameraCaptureAllowed,
  cover: filters.cover,
});
