import { LoaderFunctionArgs, MetaFunction, useLoaderData, useParams } from "react-router";
import { eventSeries, isReleaseEventSeries } from "~/features/event-series/eventSeries.ts";
import { eventSeriesPageMeta } from "~/features/event-series/eventSeriesMeta.ts";
import { EventSeriesPage } from "~/features/event-series/EventSeriesPage.tsx";
import { loadEventSeriesEntries } from "~/features/event-series/loadEventSeriesEntries.server.ts";
import { ReleaseEventSeriesPage } from "~/features/event-series/ReleaseEventSeriesPage.tsx";

export const loader = async (args: LoaderFunctionArgs) => {
  const { seriesSlug } = args.params;
  const series = eventSeries.find(({ slug }) => slug === seriesSlug);
  if (series == undefined) {
    throw new Response("Event series is not found.", { status: 404 });
  }

  return {
    title: series.title,
    keyword: series.keyword,
    pageTitle: series.pageTitle,
    pageDescription: series.pageDescription,
    entries: await loadEventSeriesEntries(series.slug, args),
  };
};

export const meta: MetaFunction<typeof loader> = ({ loaderData, location }) => {
  if (loaderData == undefined) {
    return [];
  }

  return eventSeriesPageMeta(loaderData, location.pathname);
};

export default function SeriesPage() {
  const { title, keyword, entries } = useLoaderData<typeof loader>();
  const { seriesSlug } = useParams();

  if (isReleaseEventSeries(seriesSlug)) {
    return <ReleaseEventSeriesPage title={title} keyword={keyword} entries={entries} />;
  }

  return <EventSeriesPage title={title} keyword={keyword} entries={entries} />;
}
