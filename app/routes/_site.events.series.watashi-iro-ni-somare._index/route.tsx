import { MetaFunction, useLoaderData } from "react-router";
import { watashiIroNiSomareTour } from "~/features/events/series/eventSeries.ts";
import { EventSeriesPage } from "~/features/events/series/EventSeriesPage.tsx";
import { loadEventSeriesYears } from "~/features/events/series/loadEventSeriesYears.server.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import type { Route } from "./+types/route.ts";

const { slug, title } = watashiIroNiSomareTour;

export const meta: MetaFunction = () => [
  { title: formatTitle(title) },
  { name: "description", content: `${title} の公演一覧。` },
];

export const loader = async (args: Route.LoaderArgs) => ({
  years: await loadEventSeriesYears(slug, args),
});

export default function WatashiIroNiSomarePage() {
  const { years } = useLoaderData<typeof loader>();

  return <EventSeriesPage title={title} years={years} />;
}
