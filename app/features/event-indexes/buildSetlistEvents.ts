import { ActType, type Act } from "~/features/events/act.ts";
import { EventModule } from "~/features/events/eventModule.ts";
import { wasEventHeldBefore } from "~/features/events/performedActs.ts";
import type { SongSegment } from "~/features/events/setlist.ts";
import type { SetlistAct, SetlistEvent } from "~/features/setlists/searchData.ts";
import { normalizeSearchText } from "~/features/setlists/searchText.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";

export const buildSetlistEvents = (events: EventModule[], today: NaiveDate): SetlistEvent[] => {
  const date = today.toString();
  return events
    .flatMap((event): SetlistEvent[] => {
      const { meta } = event;

      if (meta.liveType == undefined || !wasEventHeldBefore(meta, date)) {
        return [];
      }

      const liveActs = meta.acts.filter(
        (act) =>
          act.status == undefined &&
          (act.types.includes(ActType.LIVE) || act.types.includes(ActType["COLLABORATION LIVE"])),
      );
      const hasRegisteredActs = meta.acts.length > 0;
      if (hasRegisteredActs && liveActs.length === 0) {
        return [];
      }

      const acts = hasRegisteredActs ? liveActs.map(makeSetlistAct) : [emptySetlistAct()];
      const title = meta.title || meta.summary;
      const eventSearchText = normalizeSearchText(
        withSearchVariants([
          meta.summary,
          title,
          meta.date,
          meta.date.slice(0, 4),
          ...meta.keywords,
          meta.region,
          meta.location,
        ]).join(" "),
      );

      return [
        {
          slug: event.slug,
          date: meta.date,
          summary: meta.summary,
          title,
          liveType: meta.liveType,
          region: meta.region,
          location: meta.location,
          image: meta.images[0],
          acts,
          actCount: liveActs.length,
          eventSearchText,
        },
      ];
    })
    .toSorted((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug));
};

const makeSetlistAct = (act: Act): SetlistAct => {
  const songTitles = act.setlist.flatMap((segment) =>
    segment.kind == "song" ? [segment.songTitle] : [],
  );
  const performerTerms = new Set(
    act.setlist.flatMap((segment) =>
      segment.kind == "song" ? getPerformerSearchTerms(segment.performers) : [],
    ),
  );
  const costumeNames = [
    ...new Set(
      act.setlist.flatMap((segment) => {
        if (segment.kind == "costume") {
          return segment.costumeNames;
        }
        if ("costumeNames" in segment && segment.costumeNames != undefined) {
          return segment.costumeNames;
        }
        return [];
      }),
    ),
  ];
  const songCount = songTitles.length;
  const hasFirstPerformance = act.setlist.some(
    (segment) => segment.kind == "song" && segment.isFirstPerformance,
  );
  const searchableItems = withSearchVariants([
    act.title,
    act.start,
    ...songTitles,
    ...performerTerms,
    ...costumeNames,
    ...act.links.flatMap((link) => [link.text, link.url]),
  ]);

  return {
    title: act.title,
    start: act.start,
    setlist: act.setlist,
    links: act.links,
    songTitles,
    costumeNames,
    songCount,
    hasFirstPerformance: hasFirstPerformance ? true : undefined,
    searchText: normalizeSearchText(searchableItems.filter(isNonEmptyString).join(" ")),
  };
};

const getPerformerSearchTerms = (performers: SongSegment["performers"]): string[] => {
  return (
    performers?.flatMap((performer) => {
      if (performer.kind === "takaneko") {
        return performer.member == undefined ? [] : [performer.member];
      }
      if (performer.kind === "artist" && performer.name === "高嶺のなでしこ") {
        return [];
      }
      if (performer.kind === "member" && performer.group !== "高嶺のなでしこ") {
        return [performer.name, performer.group];
      }
      return [performer.name];
    }) ?? []
  );
};

const emptySetlistAct = (): SetlistAct => {
  return {
    setlist: [],
    links: [],
    songTitles: [],
    costumeNames: [],
    songCount: 0,
    searchText: "",
  };
};

const withSearchVariants = (values: (string | undefined)[]): string[] => {
  return values.filter(isNonEmptyString).flatMap((value) => [value, englishAcronym(value)]);
};

const isNonEmptyString = (value: string | undefined): value is string => {
  return value != undefined && value != "";
};

const englishAcronym = (value: string): string => {
  const words = value.match(/[A-Za-z0-9]+/gu) ?? [];
  if (words.length < 2) {
    return "";
  }

  return words.map((word) => word[0] ?? "").join("");
};
