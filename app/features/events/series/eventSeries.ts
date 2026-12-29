type EventSeries = {
  title: string;
  keyword: string;
};

export const eventSeries = {
  tif: { title: "TOKYO IDOL FESTIVAL (TIF)", keyword: "TIF" },
  "takaneko-fes": { title: "たかねこフェス", keyword: "たかねこフェス" },
} satisfies Record<string, EventSeries>;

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
