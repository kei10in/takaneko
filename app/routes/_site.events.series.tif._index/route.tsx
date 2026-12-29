import { MetaFunction, useLoaderData } from "react-router";
import { eventSeries } from "~/features/events/series/eventSeries.ts";
import { EventSeriesPage } from "~/features/events/series/EventSeriesPage.tsx";
import { loadEventSeriesYears } from "~/features/events/series/loadEventSeriesYears.server.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import type { Route } from "./+types/route.ts";

const { title } = eventSeries.tif;

export const meta: MetaFunction = () => [
  { title: formatTitle(title) },
  { name: "description", content: `${title} の高嶺のなでしこの出演記録。` },
];

export const loader = async (args: Route.LoaderArgs) => ({
  years: await loadEventSeriesYears("tif", args),
});

export default function TifPage() {
  const { years } = useLoaderData<typeof loader>();

  return <EventSeriesPage title={title} years={years} />;
}
