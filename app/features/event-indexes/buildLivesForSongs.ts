import { EventModule } from "~/features/events/eventModule.ts";
import { getPerformedLiveActs } from "~/features/events/performedActs.ts";
import { isTakanekoRepertoirePerformance } from "~/features/events/setlist.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { makeLivesForSongMap } from "./songActivities.ts";

export const buildLivesForSongs = (events: EventModule[], buildDate: NaiveDate) => {
  const today = buildDate.toString();
  const recentSetlists = events
    .flatMap(({ meta, slug }) => {
      const songsByAct = getPerformedLiveActs(meta, today).map((act) =>
        act.setlist.filter((segment) => segment.kind === "song"),
      );
      // 共演曲だけの枠も、セットリストが記録済みの枠として扱う。
      if (songsByAct.length === 0 || songsByAct.some((songs) => songs.length === 0)) {
        return [];
      }
      const repertoireTitles = songsByAct
        .flat()
        .filter(isTakanekoRepertoirePerformance)
        .map((song) => song.songTitle);
      return repertoireTitles.length === 0
        ? []
        : [{ date: meta.date, slug, soloTitles: repertoireTitles }];
    })
    .toSorted((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))
    .slice(0, 20)
    .map(({ soloTitles }) => new Set(soloTitles));

  const livesForSongs = makeLivesForSongMap(events, buildDate);
  return livesForSongs.map((song) => {
    return {
      ...song,
      performanceRanking: {
        rank: livesForSongs.filter((other) => other.count > song.count).length + 1,
        songCount: livesForSongs.length,
      },
      recentPerformanceRate: {
        performedCount: recentSetlists.filter((songs) => songs.has(song.name)).length,
        eventCount: recentSetlists.length,
      },
    };
  });
};
