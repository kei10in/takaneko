import { ALL_SONGS } from "~/features/songs/songs.ts";
import type { SongMetaDescriptor } from "~/features/songs/types.ts";
import type { LivesForSong, SimpleSongActivity } from "~/features/stats/songs/lives.ts";
import type { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { Act } from "../events/act.ts";
import { EventModule } from "../events/eventModule.ts";
import { getPerformedLiveActs } from "../events/performedActs.ts";
import {
  getTakanekoMembers,
  isTakanekoRepertoirePerformance,
  SongSegment,
} from "../events/setlist.ts";

export interface SongActivitySummary {
  name: string;
  count: number;
  song: SongMetaDescriptor;
  events: {
    segments: { act: Act; segment: SongSegment }[];
    event: EventModule;
  }[];
}

export const makeSongToLiveMap = (
  events: EventModule[],
  songs: SongMetaDescriptor[],
  today: NaiveDate,
) => {
  const result: Record<string, SongActivitySummary> = {};
  songs.forEach((song) => {
    result[song.name] = { name: song.name, count: 0, song, events: [] };
  });

  const date = today.toString();
  events.forEach((event) => {
    const actMap: Record<string, { act: Act; segment: SongSegment }[]> = {};

    getPerformedLiveActs(event.meta, date).forEach((act) => {
      act.setlist
        .filter((segment) => segment.kind === "song")
        .filter(isTakanekoRepertoirePerformance)
        .forEach((segment) => {
          const { songTitle: song } = segment;
          if (actMap[song] == undefined) {
            actMap[song] = [];
          }
          actMap[song].push({ act, segment });
        });
    });

    Object.entries(actMap).forEach(([song, segments]) => {
      if (!result[song]) {
        return;
      }

      result[song].count += segments.length;
      result[song].events.push({ segments, event });
    });
  });

  return result;
};

export const makeLivesForSongMap = (events: EventModule[], today: NaiveDate): LivesForSong[] => {
  const songToLiveMap = makeSongToLiveMap(events, ALL_SONGS, today);

  const result = Object.values(songToLiveMap).map((activitySummary) => {
    const performedLives: SimpleSongActivity[] = activitySummary.events.map((e) => {
      const image = e.event.meta.images[0];

      return {
        event: {
          slug: e.event.slug,
          summary: e.event.meta.summary,
          title: e.event.meta.title,
          liveType: e.event.meta.liveType,
          date: e.event.meta.date,
          region: e.event.meta.region,
          location: e.event.meta.location,
          image: image == undefined ? undefined : { path: image.path, ref: image.ref },
        },

        segments: e.segments.map(({ act, segment }) => ({
          actTitle: act.title,
          section: segment.section,
          costumeNames: segment.costumeNames,
          index: segment.index,
          members: getTakanekoMembers(segment),
        })),
      };
    });

    const costumeCount: Record<string, number> = {};
    activitySummary.events.forEach(({ segments }) => {
      segments.forEach(({ segment }) => {
        const costumes = segment.costumeNames ?? ["Unknown"];
        costumes.forEach((costume) => {
          if (costumeCount[costume] == undefined) {
            costumeCount[costume] = 0;
          }
          costumeCount[costume]++;
        });
      });
    });

    const data = {
      slug: activitySummary.song.slug,
      name: activitySummary.song.name,
      count: activitySummary.count,
      cameraCaptureAllowedCount: activitySummary.events.reduce(
        (count, { segments }) =>
          count + segments.filter(({ segment }) => segment.isCameraCaptureAllowed).length,
        0,
      ),
      costumeStats: Object.entries(costumeCount)
        .map(([costumeName, count]) => ({
          costumeName,
          count,
        }))
        .toSorted((a, b) => b.count - a.count),
      lives: performedLives,
    };

    return data;
  });

  return result;
};
