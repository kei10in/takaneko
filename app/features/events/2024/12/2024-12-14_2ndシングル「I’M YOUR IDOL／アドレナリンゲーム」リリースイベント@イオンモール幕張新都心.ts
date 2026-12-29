import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary:
    "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」リリースイベント@イオンモール幕張新都心",
  keywords: ["I’M YOUR IDOL / アドレナリンゲーム"],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["握手会"],
  date: "2024-12-14",
  region: "千葉",
  location: "イオンモール幕張新都心 グランドモール1F グランドスクエア",
  present: ["高嶺のなでしこ"],
  absent: ["城月菜央"],
  images: [
    {
      path: "/events/2024/2024-12-14_2nd シングル「I’M YOUR IDOL／アドレナリンゲーム」リリースイベント.jpg",
      ref: "https://takanenonadeshiko.jp/?p=3048",
    },
  ],
  acts: [
    {
      title: "1 部",
      types: ["LIVE"],
      open: "11:40",
      start: "12:00",
      absent: ["城月菜央"],
      setlist: [
        "衣装: I’M YOUR IDOL 衣装",
        "可愛くてごめん",
        "アドレナリンゲーム",
        "MC",
        "[撮影可能]すきっちゅーの！",
        "MC",
        "女の子は強い",
        "I’M YOUR IDOL",
      ],
      url: "https://x.com/Mikuru_hositani/status/1867857178104926486",
    },
    {
      title: "1 部 グループ握手会",
      types: ["MEET_AND_GREET"],
      start: "12:45",
      absent: ["城月菜央"],
      meetAndGreet: {
        costume: "I’M YOUR IDOL 衣装",
        lanes: [
          {
            label: "A レーン",
            members: ["城月菜央", "涼海すう", "橋本桃呼", "日向端ひな", "籾山ひめり"],
          },
          {
            label: "B レーン",
            members: ["葉月紗蘭", "春野莉々", "東山恵里沙", "星谷美来", "松本ももな"],
          },
        ],
      },
    },
    {
      title: "2 部",
      types: ["LIVE"],
      open: "14:40",
      start: "15:00",
      absent: ["城月菜央", "東山恵里沙"],
      setlist: [
        "衣装: I’M YOUR IDOL 衣装",
        "美しく生きろ",
        "アドレナリンゲーム",
        "MC",
        "[撮影可能]モテチェン！",
        "MC",
        "ファンサ",
        "I’M YOUR IDOL",
      ],
      url: "https://x.com/Mikuru_hositani/status/1867857178104926486",
    },
    {
      title: "2 部 グループ握手会",
      types: ["MEET_AND_GREET"],
      start: "15:45",
      absent: ["城月菜央", "東山恵里沙"],
      meetAndGreet: {
        costume: "I’M YOUR IDOL 衣装",
        lanes: [
          {
            label: "A レーン",
            members: ["城月菜央", "橋本桃呼", "葉月紗蘭", "東山恵里沙", "日向端ひな"],
          },
          {
            label: "B レーン",
            members: ["涼海すう", "春野莉々", "星谷美来", "松本ももな", "籾山ひめり"],
          },
        ],
      },
    },
  ],
  updatedAt: "2026-03-30",
};

export const content = /* md */ `
  ## イベント概要

  ミニライブ & グループ握手会

  - CD予約開始時間: 9:30 〜
  - CD予約受付場所: イオンモール幕張新都心 グランドモール1F グランドスクエアCD販売ブース

  ## リンク

  - [公式スケジュール](https://takanenonadeshiko.jp/?p=2892)
  - [公式ニュース](https://takanenonadeshiko.jp/?p=3048)
  - [公式 X 詳細告知](https://x.com/takanenofficial/status/1864642165261127840)
`;
