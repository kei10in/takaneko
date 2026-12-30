export const eventSeriesIndexTitle = "ライブ・イベントまとめ (β)";

type EventSeries = {
  slug: string;
  title: string;
  keyword: string;
};

export const tifSeries: EventSeries = {
  slug: "tif",
  title: "TIF",
  keyword: "TIF",
};

export const takanekoFesSeries: EventSeries = {
  slug: "takaneko-fes",
  title: "たかねこフェス",
  keyword: "たかねこフェス",
};

export const eventFesSeries: EventSeries[] = [
  tifSeries,
  takanekoFesSeries,
  { slug: "jam-expo", title: "@JAM EXPO", keyword: "@JAMEXPO" },
  { slug: "cho-natsuzome", title: "超NATSUZOME", keyword: "超NATSUZOME" },
  { slug: "roppongi-idol-festival", title: "六本木アイドルフェスティバル", keyword: "RIF" },
  { slug: "idorise-festival", title: "IDORISE!! FESTIVAL", keyword: "IDORISE!! FESTIVAL" },
  { slug: "spark", title: "SPARK", keyword: "SPARK" },
  { slug: "kabukicho-up-gate", title: "歌舞伎町UP GATE↑↑", keyword: "歌舞伎町UP GATE↑↑" },
  { slug: "nig-fes", title: "NIG FES", keyword: "NIG FES" },
];

export const eventReleaseSeries: EventSeries[] = [
  { slug: "a-world-in-our-colors", title: "A World in Our Colors" },
  { slug: "miageru-tabi-ni-koi-o-suru", title: "見上げるたびに、恋をする。" },
  { slug: "im-your-idol", title: "I’M YOUR IDOL / アドレナリンゲーム" },
  { slug: "utsukushiku-ikiro", title: "美しく生きろ / 恋を知った世界" },
  { slug: "anti-fan", title: "アンチファン" },
].map((series) => ({ ...series, keyword: series.title }));

export const eventSeries: EventSeries[] = [...eventFesSeries, ...eventReleaseSeries];

export const bouquetOf9FlowersTour: EventSeries = {
  slug: "bouquet-of-9-flowers",
  title: "Live Tour - Bouquet of 9 Flowers -",
  keyword: "Bouquet of 9 Flowers",
};

export const springRideTour: EventSeries = {
  slug: "spring-ride",
  title: "Spring Ride",
  keyword: "Spring Ride",
};

export const mabatakiSaeWasureruTour: EventSeries = {
  slug: "mabataki-sae-wasureru",
  title: "2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」",
  keyword: "瞬きさえ忘れる。",
};

export const watashiIroNiSomareTour: EventSeries = {
  slug: "watashi-iro-ni-somare",
  title: "全国ツアー2024 “わたし色に染まれ”",
  keyword: "わたし色に染まれ",
};

export const firstTripTour: EventSeries = {
  slug: "first-trip",
  title: "全国お招きツアー2023 〜First trip〜",
  keyword: "全国お招きツアー ～First trip～",
};

export const eventTours: EventSeries[] = [
  bouquetOf9FlowersTour,
  springRideTour,
  mabatakiSaeWasureruTour,
  watashiIroNiSomareTour,
  firstTripTour,
];

type EventSeriesEntry = {
  slug: string;
  date: string;
  title: string;
  location?: string;
  imagePath?: string;
};

export type EventSeriesYear = {
  year: string;
  events: EventSeriesEntry[];
};
