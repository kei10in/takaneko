import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "STARRZ TOKYO 2025",
  keywords: ["STARRZ TOKYO"],
  category: "LIVE",
  liveType: "EVENT_LIVE",
  date: "2025-09-23",
  open: "12:00",
  start: "12:45",
  end: undefined,
  region: "東京",
  location: "日本工学院アリーナ",
  present: ["高嶺のなでしこ2"],
  images: [
    {
      path: "/events/2025/2025-09-23_STARRZ TOKYO 2025.jpg",
      ref: "https://x.com/takanenofficial/status/1943612602111643962",
    },
    {
      path: "/events/2025/2025-09-23_STARRZ TOKYO 2025_タイムテーブル.jpg",
      ref: "https://x.com/starrz_tokyo/status/1969603358152687808",
      tags: ["timetable"],
    },
    {
      path: "/events/2025/2025-09-23_STARRZ TOKYO 2025_タイムテーブル概要.jpg",
      ref: "https://x.com/starrz_tokyo/status/1966698356949823661",
    },
  ],
  link: {
    text: "STARRZ TOKYO 2025 公式サイト",
    url: "https://starrz.tokyo/",
  },
  ticket: "https://starrz.tokyo/ticket/",
  streamings: {
    text: "ニコニコ生放送",
    url: "https://live.nicovideo.jp/watch/lv348605969",
  },
  goods: {
    time: undefined,
    lineup: undefined,
    url: undefined,
  },
  acts: [
    {
      title: "ライブ",
      types: ["LIVE"],
      start: "15:35",
      end: "15:55",
      setlist: [
        "衣装:見上げるたびに、恋をする。衣装",
        "可愛くてごめん",
        "初恋のこたえ。",
        "花は誓いを忘れない",
        "美しく生きろ",
      ],
      url: "https://x.com/Mikuru_hositani/status/1970404238078689419",
    },
    {
      title: "SPIRALGIRL ステージ - ファッションショー",
      types: ["RUNWAY"],
      start: "18:04",
      end: "18:11",
      description: `
        **出演:** 🩵涼海すう、💙籾山ひめり
      `,
    },
  ],
  updatedAt: "2025-09-23",
};

export const content = /* md */ `
  ## リンク

  - [モデルプレス ファッションショーレポート](https://mdpr.jp/news/detail/4649302)
  - [モデルプレス 舞台裏インタビュー](https://mdpr.jp/interview/detail/4649523)
  - [モデルプレス ニュース](https://mdpr.jp/music/detail/4647752)
  - [公式 X 告知](https://x.com/takanenofficial/status/1943612602111643962)
  - [STARRZ TOKYO 2025 X タイムテーブル公開](https://x.com/starrz_tokyo/status/1969603358152687808)
  - [STARRZ TOKYO 2025 X 出演者情報 涼海すう](https://x.com/starrz_tokyo/status/1960630447337300292)
  - [STARRZ TOKYO 2025 X 出演者情報 籾山ひめり](https://x.com/starrz_tokyo/status/1960635298846814355)
  - [STARRZ TOKYO 2025 X 追加モデル情報](https://x.com/starrz_tokyo/status/1960628354748498185)
`;
