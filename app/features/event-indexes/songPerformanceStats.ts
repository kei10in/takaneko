import { EventModule } from "~/features/events/eventModule.ts";
import { getPerformedLiveActs } from "~/features/events/performedActs.ts";
import { isTakanekoSoloPerformance } from "~/features/events/setlist.ts";
import { SongMetaDescriptor } from "~/features/songs/types.ts";
import { SongPerformanceStats, SongPerformed } from "~/features/stats/songs/performances.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";

export const makeSongPerformedList = (
  events: EventModule[],
  songs: SongMetaDescriptor[],
  today: NaiveDate,
): SongPerformanceStats => {
  const result: Record<string, SongPerformed> = {};
  songs.forEach((song) => {
    result[song.name] = {
      title: song.name,
      slug: song.slug,
      coverArt: song.coverArt,
      lives: [],
    };
  });

  const todayDate = today.toString();
  events.forEach((event) => {
    const { meta } = event;
    const date = meta.date;

    getPerformedLiveActs(meta, todayDate).forEach((act) => {
      act.setlist
        .filter((segment) => segment.kind === "song")
        .filter((song) => isTakanekoSoloPerformance(song) && song.performanceType !== "cover")
        .forEach((segment) => {
          if (result[segment.songTitle] == undefined) {
            return;
          }

          result[segment.songTitle].lives.push(date);
        });
    });
  });

  return { songs: Object.values(result) };
};
