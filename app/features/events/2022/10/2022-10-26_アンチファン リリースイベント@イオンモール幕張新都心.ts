import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "1st シングル「アンチファン」リリースイベント",
  keywords: ["アンチファン"],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["対面お話し会"],
  date: "2022-10-26",
  region: "千葉",
  location: "イオンモール幕張新都心グランドスクエア",
  present: ["高嶺のなでしこ"],
  images: [
    {
      path: "",
      ref: "",
    },
  ],
  acts: [
    {
      types: ["LIVE"],
      setlist: [
        "衣装:アンチファン衣装",
        "[撮影可能]アンチファン",
        "[撮影可能]ユメムスビ",
        "MC",
        "[撮影可能]ファンサ",
        "MC",
      ],
      url: "https://x.com/Mikuru_hositani/status/1585229252081102848",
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
  ## リンク

  - [公式スケジュール](https://takanenonadeshiko.jp/?p=520)
`;
