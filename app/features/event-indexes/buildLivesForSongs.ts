import { EventModule } from "~/features/events/eventModule.ts";
import { getPerformedLiveActs } from "~/features/events/performedActs.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { makeLivesForSongMap } from "./songActivities.ts";

export const buildLivesForSongs = (events: EventModule[], buildDate: NaiveDate) => {
  const today = buildDate.toString();
  const recentSetlists = events
    .flatMap(({ meta, slug }) => {
      const songsByAct = getPerformedLiveActs(meta, today).map((act) =>
        act.setlist.filter((segment) => segment.kind === "song").map((song) => song.songTitle),
      );
      if (songsByAct.length === 0 || songsByAct.some((songs) => songs.length === 0)) {
        return [];
      }
      return [{ date: meta.date, slug, songsByAct }];
    })
    .toSorted((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))
    .slice(0, 20)
    .map(({ songsByAct }) => new Set(songsByAct.flat()));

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
