import { EventMetaDescriptor } from "../../eventMeta.ts";

const officialNews = "https://takanenonadeshiko.jp/?p=5885";
const ticket = "https://ch.chara-ani.com/";

export const meta: EventMetaDescriptor = {
  summary: "年末大感謝祭 2026",
  title: "高嶺のなでしこ 年末大感謝祭 2026 個別 2 ショット撮影会・個別 TikTok 撮影会",
  category: "MEET_AND_GREET",
  liveType: undefined,
  meetAndGreetTypes: ["撮影会", "TikTok 撮影会"],
  date: "2026-12-26",
  open: undefined,
  start: "11:00",
  end: "18:20",
  region: "東京",
  location: "TOC 有明 Convention Hall WEST ホール",
  present: ["高嶺のなでしこ2"],
  images: [
    {
      path: "/events/2026/2026-12-26_年末大感謝祭2026_個別2ショット撮影会.webp",
      ref: officialNews,
    },
    {
      path: "/events/2026/2026-12-26_年末大感謝祭2026_個別TikTok撮影会.webp",
      ref: officialNews,
    },
  ],
  link: {
    text: "イベント詳細 - 公式ニュース",
    url: officialNews,
  },
  ticket,
  streamings: undefined,
  goods: {
    time: undefined,
    lineup: undefined,
    url: undefined,
  },
  acts: [],
  meetAndGreet: {
    sessions: [
      {
        title: "1 部 個別 2 ショット撮影会",
        start: "11:00",
        end: "12:00",
        lastEntry: "11:40",
        lanes: ["城月菜央", "橋本桃呼", "東山恵里沙", "日向端ひな"],
      },
      {
        title: "2 部 個別 2 ショット撮影会",
        start: "12:10",
        end: "13:10",
        lastEntry: "12:50",
        lanes: ["涼海すう", "葉月紗蘭", "松本ももな", "籾山ひめり"],
      },
      {
        title: "3 部 個別 TikTok 撮影会",
        start: "13:40",
        end: "14:40",
        lastEntry: "14:20",
        lanes: ["城月菜央", "橋本桃呼", "東山恵里沙", "日向端ひな"],
      },
      {
        title: "4 部 個別 TikTok 撮影会",
        start: "14:50",
        end: "15:50",
        lastEntry: "15:30",
        lanes: ["涼海すう", "葉月紗蘭", "松本ももな", "籾山ひめり"],
      },
      {
        title: "5 部 個別 2 ショット撮影会",
        start: "16:10",
        end: "17:10",
        lastEntry: "16:50",
        lanes: ["城月菜央", "橋本桃呼", "東山恵里沙", "日向端ひな"],
      },
      {
        title: "6 部 個別 2 ショット撮影会",
        start: "17:20",
        end: "18:20",
        lastEntry: "18:00",
        lanes: ["涼海すう", "葉月紗蘭", "松本ももな", "籾山ひめり"],
      },
    ],
  },
  updatedAt: "2026-11-30",
};

export const content = /* md */ `
  ## イベント概要

  個別 TikTok 撮影会 & 個別 2 ショット撮影会

  ## 事前販売

  ### 個別 TikTok 撮影会

  #### 1 回目受付

  - **受付期間:** 12月1日(火) 17:00 〜 12月2日(水) 14:00
  - **抽選結果:** 12月2日(水) 15:00 以降にメールで案内
  - **申込制限:** 5 種まで、1 種あたり 1 枚まで。最大 5 枚。

  #### 2 回目受付

  - **受付期間:** 12月2日(水) 17:00 〜 12月3日(木) 14:00
  - **抽選結果:** 12月3日(木) 15:00 以降にメールで案内
  - **申込制限:** 5 種まで、1 種あたり 1 枚まで。最大 5 枚。

  #### 3 回目受付

  - **受付期間:** 12月3日(木) 17:00 〜 12月4日(金) 14:00
  - **抽選結果:** 12月4日(金) 15:00 以降にメールで案内
  - **申込制限:** 5 種まで、1 種あたり 1 枚まで。最大 5 枚。

  ### 個別 2 ショット撮影会

  #### 1 回目受付

  - **受付期間:** 12月1日(火) 17:00 〜 12月2日(水) 14:00
  - **抽選結果:** 12月2日(水) 15:00 以降にメールで案内
  - **申込制限:** 5 種まで、1 種あたり 1 枚まで。最大 5 枚。

  #### 2 回目受付

  - **受付期間:** 12月2日(水) 17:00 〜 12月3日(木) 14:00
  - **抽選結果:** 12月3日(木) 15:00 以降にメールで案内
  - **申込制限:** 5 種まで、1 種あたり 2 枚まで。最大 10 枚。

  #### 3 回目受付

  - **受付期間:** 12月3日(木) 17:00 〜 12月4日(金) 14:00
  - **抽選結果:** 12月4日(金) 15:00 以降にメールで案内
  - **申込制限:** 5 種まで、1 種あたり 3 枚まで。最大 15 枚。

  ## リンク

  - [開催・抽選受付のお知らせ - 公式ニュース](${officialNews})
  - [抽選受付 - キャラアニ・チャンス](${ticket})
  - [TikTok 撮影会の説明動画 - YouTube](https://youtu.be/r-TDDHomDic)
`;
