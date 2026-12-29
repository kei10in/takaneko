import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary:
    "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」リリースイベント@池袋サンシャインシティ",
  keywords: ["I’M YOUR IDOL / アドレナリンゲーム"],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["握手会"],
  date: "2024-12-11",
  region: "東京",
  location: "池袋・サンシャインシティ噴水広場",
  present: ["高嶺のなでしこ"],
  images: [
    {
      path: "/events/2024/2024-12-11_2nd シングル「I’M YOUR IDOL／アドレナリンゲーム」リリースイベント.jpg",
      ref: "https://takanenonadeshiko.jp/?p=3035",
    },
  ],
  acts: [
    {
      types: ["LIVE"],
      open: "16:00",
      start: "16:30",
      setlist: [
        "衣装: I’M YOUR IDOL 衣装",
        "Overture",
        "I’M YOUR IDOL",
        "MC",
        "アドレナリンゲーム",
        "MC",
        "[撮影可能]モテチェン！",
        "[撮影可能]私より好きでいて",
        "MC",
        "アイのウイルス",
        "ファンサ",
      ],
      links: [
        {
          text: "イベントレポート",
          url: "https://prtimes.jp/main/html/rd/p/000000692.000025517.html",
        },
      ],
    },
    {
      title: "グループ握手会",
      types: ["MEET_AND_GREET"],
      start: "17:20",
      meetAndGreet: {
        costume: "「I’M YOUR IDOL」MV 衣装",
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
  updatedAt: "2025-06-22",
};

export const content = /* md */ `
  ## イベント概要

  ライブ & 全員握手会

  ライブの優先エリアは事前受付が必要です。

  ## リンク

  - [イベントレポート](https://prtimes.jp/main/html/rd/p/000000692.000025517.html)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=2889)
  - [公式ニュース](https://takanenonadeshiko.jp/?p=3035)
  - [公式 X 詳細](https://x.com/takanenofficial/status/1864642165261127840)
`;
