import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "1st シングル「アンチファン」リリースイベント",
  keywords: ["アンチファン"],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["対面お話し会"],
  date: "2022-09-17",
  region: "大阪",
  location: "タワーレコード梅田NU茶屋町店",
  present: ["高嶺のなでしこ"],
  link: {
    text: "イベント詳細",
    url: "https://takanenonadeshiko.jp/?p=435",
  },
  images: [
    {
      path: "",
      ref: "",
    },
  ],
  acts: [
    {
      title: "ミニライブ",
      types: ["LIVE"],
      setlist: [
        "衣装:アンチファン衣装",
        "[撮影可能]アンチファン",
        "MC",
        "[撮影可能]ユメムスビ",
        "[撮影可能]ファンサ",
      ],
      url: "https://x.com/Mikuru_hositani/status/1571062386270015489",
    },
    {
      title: "グループトーク会",
      types: ["MEET_AND_GREET"],
      meetAndGreet: {
        costume: "アンチファン衣装",
        lanes: [
          {
            label: "A",
            members: ["橋本桃呼", "春野莉々", "東山恵里沙", "日向端ひな", "籾山ひめり"],
          },
          {
            label: "B",
            members: ["城月菜央", "涼海すう", "葉月紗蘭", "星谷美来", "松本ももな"],
          },
        ],
      },
    },
  ],
  updatedAt: "2026-12-31",
};

export const content = /* md */ `
  ## リンク

  - [イベント詳細 - 公式ニュース](https://takanenonadeshiko.jp/?p=435)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=437)
`;
