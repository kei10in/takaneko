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
