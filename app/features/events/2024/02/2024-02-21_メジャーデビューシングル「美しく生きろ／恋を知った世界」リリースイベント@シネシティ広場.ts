import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary:
    "メジャーデビューシングル「美しく生きろ / 恋を知った世界」リリースイベント@シネシティ広場",
  keywords: ["美しく生きろ / 恋を知った世界"],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["握手会"],
  date: "2024-02-21",
  open: "14:30",
  start: "15:00",
  region: "東京",
  location: "東急歌舞伎町タワー前 歌舞伎町シネシティ広場",
  present: ["高嶺のなでしこ"],
  images: [
    {
      path: "",
      ref: "",
    },
  ],
  link: {
    text: "公式ニュース",
    url: "https://takanenonadeshiko.jp/?p=1792",
  },
  acts: [
    {
      title: "ミニライブ",
      types: ["LIVE"],
      setlist: [
        "衣装: 美しく生きろ衣装",
        "Overture",
        "美しく生きろ",
        "恋を知った世界",
        "MC",
        "可愛くてごめん",
        "ファンサ",
        "MC",
      ],
      links: [
        {
          text: "高嶺のなでしこ　リリイベ　at東急歌舞伎町タワー前 歌舞伎町シネシティ広場 24/2/21 | JEYのお気楽人DIARY☆",
          url: "https://ameblo.jp/jeyayu/entry-12841901479.html",
        },
      ],
    },
    {
      title: "グループ握手会",
      types: ["MEET_AND_GREET"],
      meetAndGreet: {
        costume: "美しく生きろ衣装",
        lanes: [
          {
            label: "A レーン",
            members: ["葉月紗蘭", "春野莉々", "日向端ひな", "松本ももな", "籾山ひめり"],
          },
          {
            label: "B レーン",
            members: ["城月菜央", "涼海すう", "橋本桃呼", "東山恵里沙", "星谷美来"],
          },
        ],
      },
    },
  ],
  updatedAt: "2026-03-20",
};

export const content = /* md */ `
  ## リンク

  - [イベント詳細 - 公式ニュース](https://takanenonadeshiko.jp/?p=1792)
  - [公式ニュース](https://takanenonadeshiko.jp/?p=1788)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=1797)
`;
