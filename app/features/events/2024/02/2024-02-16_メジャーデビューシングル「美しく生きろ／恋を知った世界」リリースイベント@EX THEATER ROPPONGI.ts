import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary:
    "メジャーデビューシングル「美しく生きろ / 恋を知った世界」リリースイベント@EX THEATER ROPPONGI",
  keywords: ["美しく生きろ / 恋を知った世界"],
  category: "RELEASE_EVENT",
  meetAndGreetTypes: ["握手会"],
  date: "2024-02-16",
  region: "東京",
  location: "EX THEATER ROPPONGI",
  present: ["高嶺のなでしこ"],
  images: [
    {
      path: "",
      ref: "",
    },
  ],
  link: {
    text: "公式ニュース",
    url: "https://takanenonadeshiko.jp/?p=1780",
  },
  acts: [
    {
      title: "グループ握手会",
      types: ["MEET_AND_GREET"],
      start: "3マンライブ終演後",
      meetAndGreet: {
        lanes: [
          {
            label: "Aレーン",
            members: ["城月菜央", "葉月紗蘭", "春野莉々", "東山恵里沙", "籾山ひめり"],
          },
          {
            label: "Bレーン",
            members: ["涼海すう", "橋本桃呼", "日向端ひな", "星谷美来", "松本ももな"],
          },
        ],
        costume: "美しく生きろ衣装",
      },
    },
    {
      title: "抽選会",
      types: ["OTHER"],
      description: `
        A賞: ソロチェキ (推しサイン入れ)
        
        B賞: サインソロチェキ (メンバーランダム)
        
        C賞: サイン入りポスター (メンバーランダム、「美しく生きろ/恋を知った世界」ポスターへのサイン入れ)
      `,
    },
  ],
  updatedAt: "2026-03-20",
};

export const content = /* md */ `
  ## リンク

  - [公式ニュース](https://takanenonadeshiko.jp/?p=1780)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=1783)
`;
