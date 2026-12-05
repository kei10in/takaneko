import { MemberId } from "../profile/types.ts";

export type SongVideoType =
  | "mv"
  | "mv-making"
  | "dance-performance"
  | "dance-performance-making"
  | "pv"
  | "singing"
  | "dancing"
  | "dance-practice"
  | "live"
  | "original";

export interface SongVideo {
  type?: SongVideoType;
  text: string;
  videoId: string;
  publishedAt: string;
}

export interface SongRecording {
  name?: string | undefined;
  isrc: string;
  appleMusic?: string[];
  spotify?: string[];
  youtubeMusic?: string[];
  tunecore?: string[];
  linkfire?: string[];
}

export interface SongMetaDescriptor {
  slug: string;
  name: string;

  lyricsBy: string;
  composedBy: string;
  arrangedBy: string;

  choreographedBy?: string | undefined;

  videoRelease?: string | undefined;
  digitalRelease?: string | undefined;
  liveDebut?: string | undefined;
  repertoireSince?: string | undefined;

  tags?: SongTag[] | undefined;

  coverArt?: string;

  featuredMembers?: MemberId[] | undefined;
  officialSite?: string | undefined;

  youtube?: SongVideo[] | undefined;

  recordings?: SongRecording[];
}

export interface SongTag {
  key: string;
  name: string;
  description: string;
}
