import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "1st シングル「アンチファン」リリースイベント",
  keywords: ["アンチファン"],
  makeupFrom: [{ slug: "2022-09-19_ミニライブ＆グループトーク会" }],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["対面お話し会"],
  date: "2022-10-08",
  region: "大阪",
  location: "タワーレコード梅田NU茶屋町店",
  present: ["高嶺のなでしこ"],
  absent: ["日向端ひな"],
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
        "[撮影可能]誇り高きアイドル",
        "[撮影可能]アンチファン",
        "MC",
        "[撮影可能]ユメムスビ",
        "[撮影可能]ファンサ",
      ],
      url: "https://x.com/Mikuru_hositani/status/1578682063292506112",
    },
    {
      title: "グループトーク会",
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
  updatedAt: "2024-11-04",
};

export const content = /* md */ `
  2022年9月19日に開催予定だった「ミニライブ＆グループトーク会」が、台風の影響により10月8日に延期されました。

  https://takanenonadeshiko.jp/?p=449

  ## リンク

  - [公式ニュース](https://takanenonadeshiko.jp/?p=492)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=438)
  - [欠席告知](https://takanenonadeshiko.jp/?p=498)
`;
