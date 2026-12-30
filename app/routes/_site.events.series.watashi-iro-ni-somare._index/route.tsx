import { MetaFunction, useLoaderData } from "react-router";
import { watashiIroNiSomareTour } from "~/features/event-series/eventSeries.ts";
import { eventSeriesPageMeta } from "~/features/event-series/eventSeriesMeta.ts";
import { EventSeriesPage } from "~/features/event-series/EventSeriesPage.tsx";
import { loadEventSeriesYears } from "~/features/event-series/loadEventSeriesYears.server.ts";
import type { Route } from "./+types/route.ts";

const { slug, title, keyword } = watashiIroNiSomareTour;

export const meta: MetaFunction = ({ location }) =>
  eventSeriesPageMeta(watashiIroNiSomareTour, location.pathname);

export const loader = async (args: Route.LoaderArgs) => ({
  years: await loadEventSeriesYears(slug, args),
});

export default function WatashiIroNiSomarePage() {
  const { years } = useLoaderData<typeof loader>();

  return <EventSeriesPage title={title} keyword={keyword} years={years} />;
}
