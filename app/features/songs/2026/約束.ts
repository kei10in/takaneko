import { Original, Repertoire } from "../tags.ts";
import { SongMetaDescriptor } from "../types.ts";

export const 約束: SongMetaDescriptor = {
  slug: "約束",
  name: "約束",

  lyricsBy: "shito",
  composedBy: "shito",
  arrangedBy: "HoneyWorks",

  choreographedBy: "NaNa",

  videoRelease: "2026-10-29",
  digitalRelease: "2026-10-28",
  liveDebut: "2026-08-06",
  repertoireSince: "2026-08-06",

  tags: [Original, Repertoire],

  coverArt: "/takaneko/songs/2026/約束.jpg",

  officialSite: "",
  youtube: [
    {
      type: "mv",
      text: "MV",
      videoId: "https://www.youtube.com/watch?v=2FBXN92lJtA",
      publishedAt: "2026-10-29",
    },
    {
      type: "mv-making",
      text: "Making",
      videoId: "https://www.youtube.com/watch?v=wt0-O6UJlnQ",
      publishedAt: "2026-11-18",
    },
    {
      type: "dance-practice",
      text: "Dance Practice Video",
      videoId: "https://www.youtube.com/watch?v=Zy2tSSX0liY",
      publishedAt: "2026-11-22",
    },
  ],

  recordings: [
    {
      isrc: "JPVI02602821",
      appleMusic: ["https://music.apple.com/jp/album/6820802797?i=6820802798"],
      spotify: ["https://open.spotify.com/track/7evuwF8PwnhFT2T9dFH4cM"],
      youtubeMusic: ["https://music.youtube.com/watch?v=XtVfZh_6mv0"],
      linkfire: ["https://jvcmusic.lnk.to/Yakusoku"],
    },
  ],
};
