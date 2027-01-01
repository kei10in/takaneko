import type { EventStatus } from "~/features/events/eventMeta.ts";
import type { EventType, LiveType, MeetAndGreetType } from "~/features/events/EventType.ts";

export const eventSeriesIndexTitle = "ライブ・イベントまとめ (β)";

type EventSeries = {
  slug: string;
  title: string;
  keyword: string;
  pageTitle: string;
  pageDescription: string;
};

const titleToPageTitleForFes = (title: string) => {
  return `たかねこの ${title} 出演履歴`;
};

const descriptionForFest = (eventName: string) => {
  return `高嶺のなでしこの「${eventName}」の出演履歴です。会場やステージ、セットリストなどを確認できます。`;
};

export const tifSeries: EventSeries = {
  slug: "tif",
  title: "TIF",
  keyword: "TIF",
  pageTitle: titleToPageTitleForFes("TIF"),
  pageDescription: descriptionForFest("TOKYO IDOL FESTIVAL (TIF)"),
};

export const takanekoFesSeries: EventSeries = {
  slug: "takaneko-fes",
  title: "たかねこフェス",
  keyword: "たかねこフェス",
  pageTitle: "たかねこフェス 開催履歴",
  pageDescription:
    "高嶺のなでしこの「たかねこフェス」の開催履歴です。回ごとの出演日や会場、セットリストなどを確認できます。",
};

export const eventHostedSeries: EventSeries[] = [
  {
    slug: "christmas-party",
    title: "たかねこクリスマスパーティー",
    keyword: "たかねこクリパ",
    pageTitle: "たかねこクリスマスパーティー 開催履歴",
    pageDescription:
      "たかねこクリスマスパーティーの開催履歴です。各年の開催日や会場、セットリストなどを確認できます。",
  },
  {
    slug: "fan-meeting",
    title: "ファンミーティング",
    keyword: "たかねこファンミ",
    pageTitle: "高嶺のなでしこ ファンミーティング 開催履歴",
    pageDescription:
      "高嶺のなでしこのファンミーティングの開催履歴です。回ごとの開催日や会場、セットリストなどを確認できます。",
  },
  takanekoFesSeries,
];

export const eventFesSeries: EventSeries[] = [
  tifSeries,
  {
    slug: "jam-expo",
    title: "@JAM EXPO",
    keyword: "@JAM EXPO",
    pageTitle: titleToPageTitleForFes("@JAM EXPO"),
    pageDescription: descriptionForFest("@JAM EXPO"),
  },
  {
    slug: "cho-natsuzome",
    title: "超NATSUZOME",
    keyword: "超NATSUZOME",
    pageTitle: titleToPageTitleForFes("超NATSUZOME"),
    pageDescription: descriptionForFest("超NATSUZOME"),
  },
  {
    slug: "roppongi-idol-festival",
    title: "六本木アイドルフェスティバル",
    keyword: "RIF",
    pageTitle: titleToPageTitleForFes("六本木アイドルフェスティバル"),
    pageDescription: descriptionForFest("六本木アイドルフェスティバル (RIF)"),
  },
  {
    slug: "idorise-festival",
    title: "IDORISE!! FESTIVAL",
    keyword: "IDORISE!! FESTIVAL",
    pageTitle: titleToPageTitleForFes("IDORISE!! FESTIVAL"),
    pageDescription: descriptionForFest("IDORISE!! FESTIVAL"),
  },
  {
    slug: "spark",
    title: "SPARK",
    keyword: "SPARK",
    pageTitle: titleToPageTitleForFes("SPARK"),
    pageDescription: descriptionForFest("SPARK"),
  },
  {
    slug: "kabukicho-up-gate",
    title: "歌舞伎町UP GATE↑↑",
    keyword: "歌舞伎町UP GATE↑↑",
    pageTitle: titleToPageTitleForFes("歌舞伎町UP GATE↑↑"),
    pageDescription: descriptionForFest("歌舞伎町UP GATE↑↑"),
  },
  {
    slug: "nig-fes",
    title: "NIG FES",
    keyword: "NIG FES",
    pageTitle: titleToPageTitleForFes("NIG FES"),
    pageDescription: descriptionForFest("NIG FES"),
  },
];

const titleForReleaseEvent = (title: string) => {
  return `${title}（リリースイベント一覧）`;
};

const descriptionForReleaseEvent = (title: string) => {
  return `高嶺のなでしこ ${title}のリリースイベント一覧です。会場や開催日、イベント内容、セットリストなどを確認できます。`;
};

export const eventReleaseSeries: EventSeries[] = [
  {
    slug: "a-world-in-our-colors",
    title: "2nd アルバム「A World in Our Colors」",
    keyword: "A World in Our Colors",
    pageTitle: titleForReleaseEvent("2nd アルバム「A World in Our Colors」"),
    pageDescription: descriptionForReleaseEvent("2nd アルバム「A World in Our Colors」"),
  },
  {
    slug: "miageru-tabi-ni-koi-o-suru",
    title: "1st アルバム「見上げるたびに、恋をする。」",
    keyword: "見上げるたびに、恋をする。",
    pageTitle: titleForReleaseEvent("1st アルバム「見上げるたびに、恋をする。」"),
    pageDescription: descriptionForReleaseEvent("1st アルバム「見上げるたびに、恋をする。」"),
  },
  {
    slug: "im-your-idol",
    title: "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」",
    keyword: "I’M YOUR IDOL / アドレナリンゲーム",
    pageTitle: titleForReleaseEvent("2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」"),
    pageDescription: descriptionForReleaseEvent(
      "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」",
    ),
  },
  {
    slug: "utsukushiku-ikiro",
    title: "メジャーデビューシングル「美しく生きろ / 恋を知った世界」",
    keyword: "美しく生きろ / 恋を知った世界",
    pageTitle: titleForReleaseEvent("メジャーデビューシングル「美しく生きろ / 恋を知った世界」"),
    pageDescription: descriptionForReleaseEvent(
      "メジャーデビューシングル「美しく生きろ / 恋を知った世界」",
    ),
  },
  {
    slug: "anti-fan",
    title: "1st シングル「アンチファン」",
    keyword: "アンチファン",
    pageTitle: titleForReleaseEvent("1st シングル「アンチファン」"),
    pageDescription: descriptionForReleaseEvent("1st シングル「アンチファン」"),
  },
];

export const isReleaseEventSeries = (slug: string | undefined): boolean =>
  eventReleaseSeries.some((series) => series.slug === slug);

export const eventSeries: EventSeries[] = [
  ...eventHostedSeries,
  ...eventFesSeries,
  ...eventReleaseSeries,
];

const titleForTour = (title: string) => {
  return `高嶺のなでしこ ${title} 公演一覧`;
};

const descriptionForTour = (title: string) => {
  return `高嶺のなでしこ ${title} の公演一覧です。開催日や会場、セットリストなどを確認できます。`;
};

export const bouquetOf9FlowersTour: EventSeries = {
  slug: "bouquet-of-9-flowers",
  title: "Live Tour - Bouquet of 9 Flowers -",
  keyword: "Bouquet of 9 Flowers",
  pageTitle: titleForTour("Live Tour - Bouquet of 9 Flowers -"),
  pageDescription: descriptionForTour("Live Tour - Bouquet of 9 Flowers -"),
};

export const springRideTour: EventSeries = {
  slug: "spring-ride",
  title: "東名阪ツアー 2025 – Spring Ride –",
  keyword: "Spring Ride",
  pageTitle: titleForTour("東名阪ツアー 2025 – Spring Ride –"),
  pageDescription: descriptionForTour("東名阪ツアー 2025 – Spring Ride –"),
};

export const mabatakiSaeWasureruTour: EventSeries = {
  slug: "mabataki-sae-wasureru",
  title: "2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」",
  keyword: "「瞬きさえ忘れる。」",
  pageTitle: titleForTour("2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」"),
  pageDescription: descriptionForTour("2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」"),
};

export const watashiIroNiSomareTour: EventSeries = {
  slug: "watashi-iro-ni-somare",
  title: "全国ツアー2024 “わたし色に染まれ”",
  keyword: "わたし色に染まれ",
  pageTitle: titleForTour("全国ツアー2024 “わたし色に染まれ”"),
  pageDescription: descriptionForTour("全国ツアー2024 “わたし色に染まれ”"),
};

export const firstTripTour: EventSeries = {
  slug: "first-trip",
  title: "全国お招きツアー2023 〜First trip〜",
  keyword: "全国お招きツアー",
  pageTitle: titleForTour("全国お招きツアー2023 〜First trip〜"),
  pageDescription: descriptionForTour("全国お招きツアー2023 〜First trip〜"),
};

export const eventTours: EventSeries[] = [
  bouquetOf9FlowersTour,
  springRideTour,
  mabatakiSaeWasureruTour,
  watashiIroNiSomareTour,
  firstTripTour,
];

export const allEventSeries: readonly EventSeries[] = [...eventSeries, ...eventTours];

export type EventSeriesEntry = {
  slug: string;
  title: string;
  status?: EventStatus;
  category: EventType;
  liveType?: LiveType;
  date: string;
  start?: string;
  region?: string;
  location?: string;
  isMakeup?: boolean;
  imagePath?: string;
  meetAndGreetTypes?: MeetAndGreetType[];
};
