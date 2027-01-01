import { MetaFunction, useLoaderData } from "react-router";
import { tifSeries } from "~/features/event-series/eventSeries.ts";
import { eventSeriesPageMeta } from "~/features/event-series/eventSeriesMeta.ts";
import { EventSeriesPage } from "~/features/event-series/EventSeriesPage.tsx";
import { loadEventSeriesEntries } from "~/features/event-series/loadEventSeriesEntries.server.ts";
import type { Route } from "./+types/route.ts";

const { slug, title, keyword } = tifSeries;

export const meta: MetaFunction = ({ location }) =>
  eventSeriesPageMeta(tifSeries, location.pathname);

export const loader = async (args: Route.LoaderArgs) => ({
  entries: await loadEventSeriesEntries(slug, args),
});

export default function TifPage() {
  const { entries } = useLoaderData<typeof loader>();

  return <EventSeriesPage title={title} keyword={keyword} entries={entries} />;
}
