import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "2nd シングル「I’M YOUR IDOL / タイトル未定」リリースイベント@ららぽーと豊洲",
  keywords: ["I’M YOUR IDOL / アドレナリンゲーム"],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["撮影会", "握手会"],
  date: "2024-09-22",
  location: "ららぽーと豊洲 シーサイドデッキメインステージ",
  region: "東京",
  present: ["高嶺のなでしこ"],
  absent: ["籾山ひめり"],
  images: [
    {
      path: "/events/2024/2024-09-22_2nd シングル リリースイベント@豊洲.png",
      ref: "https://takanenonadeshiko.jp/2ndsgreleaseevent_0922/",
    },
  ],
  link: {
    text: "公式ニュース",
    url: "https://takanenonadeshiko.jp/2ndsgreleaseevent_0922/",
  },
  acts: [
    {
      title: "1 部",
      types: ["LIVE"],
      open: "11:30",
      start: "12:00",
      setlist: [
        "衣装: I’M YOUR IDOL 衣装",
        "I’M YOUR IDOL",
        "女の子は強い",
        "MC",
        "[撮影可能]可愛くてごめん",
        "[撮影可能]モテチェン！",
        "MC",
        "僕は君になれない",
      ],
      url: "https://x.com/Mikuru_hositani/status/1837744999641108565",
    },
    {
      title: "1 部 グループ握手会・グループ撮影会",
      types: ["MEET_AND_GREET"],
      start: "13:15",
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
      open: "15:30",
      start: "16:00",
      setlist: [
        "衣装: I’M YOUR IDOL 衣装",
        "I’M YOUR IDOL",
        "ユメムスビ",
        "MC",
        "[撮影可能]私より好きでいて",
        "[撮影可能]乙女どもよ。",
        "MC",
        "ファンサ",
      ],
      url: "https://x.com/Mikuru_hositani/status/1837800149298696279",
    },
    {
      title: "2 部 グループ握手会・グループ撮影会",
      types: ["MEET_AND_GREET"],
      start: "16:45",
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
  updatedAt: "2026-03-28",
};

export const content = /* md */ `
  ## イベント詳細

  - [イベント詳細 - 高嶺のなでしこ公式](https://takanenonadeshiko.jp/2ndsgreleaseevent_0922/)
  - [イベント詳細 - ビクター エンターテイメント](https://www.jvcmusic.co.jp/-/News/A028511/20.html)

  ## リンク

  - [籾山ひめりイベント欠席に関するお知らせ](https://takanenonadeshiko.jp/?p=2473)
  - [公式ニュース - リリース記念イベント一覧](https://takanenonadeshiko.jp/2ndsgreleaseevent_all/)
  - [公式 X - イベント詳細告知](https://x.com/takanenofficial/status/1833865384518107256)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=2355)
  - [ビクター エンターテイメント ニュース](https://www.jvcmusic.co.jp/-/News/A028511/16.html)
`;
