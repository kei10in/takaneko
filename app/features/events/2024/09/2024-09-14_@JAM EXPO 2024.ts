import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "@JAM EXPO 2024 supported by UP-T",
  keywords: ["@JAM EXPO"],
  category: "LIVE",
  liveType: "FESTIVAL",
  date: "2024-09-14",
  region: "神奈川",
  location: "横浜アリーナ",
  present: ["高嶺のなでしこ"],
  images: [
    {
      path: "/events/2024/2024-09-14_@JAM EXPO 2024 タイムテーブル.jpg",
      ref: "https://x.com/at_jam/status/1824370523155112191",
      tags: ["timetable"],
    },
  ],
  link: {
    text: "@JAM EXPO 2024",
    url: "https://atjam.jp/expo2024",
  },
  acts: [
    {
      title: "ストロベリーステージ",
      types: ["LIVE"],
      start: "11:05",
      end: "11:35",
      setlist: [
        "衣装: わたし色に染まれ衣装",
        "美しく生きろ",
        "センパイ。",
        "初恋のひと。",
        "MC",
        "決戦スピリット",
        "ファンサ",
        "恋を知った世界",
      ],
      url: "https://x.com/Mikuru_hositani/status/1834841509868478945",
    },
    {
      title: "ストロベリーステージ スペシャルコラボタイム",
      types: ["COLLABORATION LIVE"],
      start: "12:55",
      end: "13:10",
      setlist: [
        "衣装: わたし色に染まれ衣装",
        "[楽曲交換: 虹のコンキスタドール]キミのこと好きなのバレてます!? (高嶺のなでしこ)",
        "[楽曲交換]恋を知った世界 (虹のコンキスタドール)",
      ],
      links: [
        {
          text: "@JAM EXPO 2024 初日公演レポート",
          url: "https://natalie.mu/music/news/591923",
        },
      ],
    },
  ],
};

export const content = /* md */ `
  ## リンク

  - [タイムテーブル](https://x.com/at_jam/status/1824370523155112191)
`;
