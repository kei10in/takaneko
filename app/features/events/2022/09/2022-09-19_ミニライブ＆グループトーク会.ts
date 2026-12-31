import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "1st シングル「アンチファン」リリースイベント",
  keywords: ["アンチファン"],
  status: "RESCHEDULED",
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["対面お話し会"],
  date: "2022-09-19",
  region: "大阪",
  location: "タワーレコード難波店",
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
      status: "RESCHEDULED",
      types: ["LIVE"],
      setlist: [],
      url: "",
    },
    {
      title: "グループトーク会",
      status: "RESCHEDULED",
      types: ["MEET_AND_GREET"],
      meetAndGreet: {
        costume: "アンチファン衣装",
        lanes: [
          {
            label: "A",
            members: ["城月菜央", "橋本桃呼", "東山恵里沙", "星谷美来", "籾山ひめり"],
          },
          {
            label: "B",
            members: ["涼海すう", "葉月紗蘭", "春野莉々", "日向端ひな", "松本ももな"],
          },
        ],
      },
    },
  ],
  updatedAt: "2026-12-31",
};

export const content = /* md */ `
  台風により延期

  https://takanenonadeshiko.jp/?p=449

  ## リンク

  - [公式ニュース 振替日案内](https://takanenonadeshiko.jp/?p=492)
  - [イベント詳細 - 公式ニュース](https://takanenonadeshiko.jp/?p=435)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=438)
`;
