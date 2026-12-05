import { useOutletContext } from "react-router";
import { SongMetaDescriptor } from "~/features/songs/types.ts";
import { LivesForSong } from "~/features/stats/songs/lives.ts";

export interface SongOutletContext {
  track: SongMetaDescriptor;
  performances: LivesForSong | undefined;
  isLoading: boolean;
}

export const useSongOutletContext = () => useOutletContext<SongOutletContext>();
