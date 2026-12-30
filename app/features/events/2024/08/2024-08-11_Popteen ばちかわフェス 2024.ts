import { EventMetaDescriptor } from "../../eventMeta.ts";

export const meta: EventMetaDescriptor = {
  summary: "Popteen ばちかわフェス 2024",
  category: "OTHER",
  liveType: "EVENT_LIVE",
  date: "2024-08-11",
  start: "11:00",
  region: "東京",
  location: "ベルエポック美容専門学校 イベントホール",
  present: ["涼海すう", "高嶺のなでしこ"],
  images: [
    {
      path: "",
      ref: "",
    },
  ],
  link: {
    text: "イベント詳細 - Popteen",
    url: "https://popteen.co.jp/media/month_magazine/2024_7_hyoushi/2024summer_event/",
  },
  acts: [
    {
      title: "昼の部",
      types: ["LIVE"],
      description: "シークレットライブステージで登場",
      setlist: ["衣装: わたし色に染まれ衣装", "可愛くてごめん", "すきっちゅーの！", "モテチェン！"],
    },
  ],
};

export const content = /* md */ `
  ## リンク

  - [開催レポート](https://popteen.co.jp/media/month_magazine/2024_10_hyoushi/bachikawafes_part1/)
  - [イベント詳細](https://popteen.co.jp/media/month_magazine/2024_7_hyoushi/2024summer_event/)
  - [公式スケジュール](https://takanenonadeshiko.jp/?p=2310)
`;
