type EventSeries = {
  title: string;
  keyword: string;
};

export const eventSeries = {
  tif: { title: "TOKYO IDOL FESTIVAL (TIF)", keyword: "TIF" },
  "takaneko-fes": { title: "たかねこフェス", keyword: "たかねこフェス" },
  "jam-expo": { title: "@JAM EXPO", keyword: "@JAMEXPO" },
  "cho-natsuzome": { title: "超NATSUZOME", keyword: "超NATSUZOME" },
} satisfies Record<string, EventSeries>;

export const isEventSeriesSlug = (slug: string | undefined): slug is keyof typeof eventSeries =>
  slug != undefined && Object.hasOwn(eventSeries, slug);

type EventSeriesEntry = {
  slug: string;
  date: string;
  title: string;
  location?: string;
};

export type EventSeriesYear = {
  year: string;
  events: EventSeriesEntry[];
};
