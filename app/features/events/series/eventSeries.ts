export const eventSeriesIndexTitle = "ライブ・イベント出演 (β)";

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

export const eventSeries: EventSeries[] = [
  tifSeries,
  takanekoFesSeries,
  { slug: "jam-expo", title: "@JAM EXPO", keyword: "@JAMEXPO" },
  { slug: "cho-natsuzome", title: "超NATSUZOME", keyword: "超NATSUZOME" },
];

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
