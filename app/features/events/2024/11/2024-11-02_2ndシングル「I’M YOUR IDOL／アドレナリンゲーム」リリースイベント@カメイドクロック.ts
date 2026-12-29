import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」リリースイベント@カメイドクロック",
  keywords: ["I’M YOUR IDOL / アドレナリンゲーム"],
  category: "RELEASE_EVENT",
  meetAndGreetTypes: ["握手会"],
  date: "2024-11-02",
  location: "カメイドクロック・カメクロステージ",
  region: "東京",
  images: [
    {
      path: "/events/2024/2024-11-02_2nd シングル「I’M YOUR IDOL／アドレナリンゲーム」リリースイベント.jpg",
      ref: "https://x.com/takanenofficial/status/1841040836337050069",
    },
  ],
  link: {
    text: "公式ニュース",
    url: "https://takanenonadeshiko.jp/?p=2737",
  },
  acts: [
    {
      title: "1 部 ミニライブ (中止)",
      types: ["LIVE"],
      status: "CANCELED",
      open: "11:40",
      start: "12:00",
      description: "中止",
    },
    {
      title: "1 部 グループ握手会",
      types: ["MEET_AND_GREET"],
      start: "12:00",
      description: "時間変更 12:45 → 12:00",
      meetAndGreet: {
        costume: "I’M YOUR IDOL 衣装",
        lanes: [
          {
            label: "A レーン",
            members: ["城月菜央", "葉月紗蘭", "日向端ひな", "松本ももな", "籾山ひめり"],
          },
          {
            label: "B レーン",
            members: ["涼海すう", "橋本桃呼", "春野莉々", "東山恵里沙", "星谷美来"],
          },
        ],
      },
    },
    {
      title: "2 部 ミニライブ (中止)",
      types: ["LIVE"],
      status: "CANCELED",
      open: "14:40",
      start: "15:00",
      description: "中止",
    },
    {
      title: "2 部 グループ握手会",
      types: ["MEET_AND_GREET"],
      start: "15:00",
      description: "時間変更 15:45 → 15:00",
      meetAndGreet: {
        costume: "I’M YOUR IDOL 衣装",
        lanes: [
          {
            label: "A レーン",
            members: ["城月菜央", "橋本桃呼", "日向端ひな", "星谷美来", "籾山ひめり"],
          },
          {
            label: "B レーン",
            members: ["涼海すう", "葉月紗蘭", "春野莉々", "東山恵里沙", "松本ももな"],
          },
        ],
      },
    },
  ],
  updatedAt: "2026-03-29",
};

export const content = /* md */ `
  ## イベント概要

  CD 予約開始時間: 10:00

  ## リンク

  - [内容変更のお知らせ](https://takanenonadeshiko.jp/?p=2778)
  - [公式ニュース](https://takanenonadeshiko.jp/?p=2737)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=2582)
  - [公式 X 詳細告知](https://x.com/takanenofficial/status/1849768429156434200)
`;
