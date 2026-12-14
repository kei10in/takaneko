import { EventModule } from "~/features/events/eventModule.ts";
import { getPerformedLiveActs } from "~/features/events/performedActs.ts";
import { isTakanekoRepertoirePerformance } from "~/features/events/setlist.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { makeLivesForSongMap } from "./songActivities.ts";

export const buildLivesForSongs = (events: EventModule[], buildDate: NaiveDate) => {
  const today = buildDate.toString();
  const recentSetlists = events
    .map(({ meta, slug }) => ({ date: meta.date, slug, acts: getPerformedLiveActs(meta, today) }))
    .filter(({ acts }) => acts.length > 0)
    .toSorted((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))
    .slice(0, 20)
    .map(
      ({ acts }) =>
        new Set(
          acts
            .flatMap((act) => act.setlist)
            .filter((segment) => segment.kind === "song")
            .filter(isTakanekoRepertoirePerformance)
            .map((song) => song.songTitle),
        ),
    );

  const livesForSongs = makeLivesForSongMap(events, buildDate);
  return livesForSongs.map((song) => {
    return {
      ...song,
      performanceRanking: {
        rank: livesForSongs.filter((other) => other.count > song.count).length + 1,
        songCount: livesForSongs.length,
      },
      recentPerformanceRate: {
        performedCount: recentSetlists.filter((repertoireTitles) => repertoireTitles.has(song.name))
          .length,
        eventCount: recentSetlists.length,
      },
    };
  });
};
