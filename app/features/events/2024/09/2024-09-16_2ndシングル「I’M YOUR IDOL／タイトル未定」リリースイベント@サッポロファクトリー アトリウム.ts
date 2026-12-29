import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary:
    "2nd シングル「I’M YOUR IDOL / タイトル未定」リリースイベント@サッポロファクトリー アトリウム",
  keywords: ["I’M YOUR IDOL / アドレナリンゲーム"],
  category: "RELEASE_EVENT",
  liveType: "RELEASE_EVENT",
  meetAndGreetTypes: ["撮影会", "握手会"],
  date: "2024-09-16",
  location: "サッポロファクトリー アトリウム",
  region: "北海道",
  images: [
    {
      path: "/events/2024/2024-09-16_2nd シングル リリースイベント@北海道.png",
      ref: "https://takanenonadeshiko.jp/2ndsgreleaseevent_0916/",
    },
  ],
  link: {
    text: "公式ニュース",
    url: "https://takanenonadeshiko.jp/2ndsgreleaseevent_0916/",
  },
  acts: [
    {
      title: "ミニライブ",
      types: ["LIVE"],
      start: "13:00",
      setlist: [
        "衣装: I’M YOUR IDOL 衣装",
        "I’M YOUR IDOL",
        "美しく生きろ",
        "MC",
        "[撮影可能]可愛くてごめん",
        "[撮影可能]モテチェン！",
        "MC",
        "ファンサ",
      ],
      url: "https://x.com/Mikuru_hositani/status/1835586747906056479",
    },
    {
      title: "グループ握手会・グループ撮影会",
      types: ["MEET_AND_GREET"],
      start: "13:45",
      meetAndGreet: {
        costume: "I’M YOUR IDOL 衣装",
        lanes: [
          {
            label: "A",
            members: ["城月菜央", "橋本桃呼", "日向端ひな", "星谷美来", "籾山ひめり"],
          },
          {
            label: "B",
            members: ["涼海すう", "葉月紗蘭", "春野莉々", "東山恵里沙", "松本ももな"],
          },
        ],
      },
    },
  ],
  updatedAt: "2026-03-22",
};

export const content = /* md */ `
  ### 支払い方法:

  現金･クレジットカード・一部電子マネー・QRコード

  ### イベント詳細:

  - [イベント詳細 - 高嶺のなでしこ公式](https://takanenonadeshiko.jp/2ndsgreleaseevent_0916/)
  - [イベント詳細 - ビクター エンターテイメント](https://www.jvcmusic.co.jp/-/News/A028511/19.html)

  ## リンク

  - [公式ニュース - リリース記念イベント一覧](https://takanenonadeshiko.jp/2ndsgreleaseevent_all/)
  - [公式 X - イベント詳細告知](<>)
  - [公式スケジュール](https://takanenonadeshiko.jp/events/event/2ndシングル「タイトル未定」リリースイベント/)
  - [ビクター エンターテイメント ニュース](https://www.jvcmusic.co.jp/-/News/A028511/16.html)
`;
