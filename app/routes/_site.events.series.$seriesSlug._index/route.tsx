import { LoaderFunctionArgs, MetaFunction, useLoaderData } from "react-router";
import { eventSeries, isEventSeriesSlug } from "~/features/events/series/eventSeries.ts";
import { EventSeriesPage } from "~/features/events/series/EventSeriesPage.tsx";
import { loadEventSeriesYears } from "~/features/events/series/loadEventSeriesYears.server.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";

export const loader = async (args: LoaderFunctionArgs) => {
  const { seriesSlug } = args.params;
  if (!isEventSeriesSlug(seriesSlug)) {
    throw new Response("Event series is not found.", { status: 404 });
  }

  return {
    title: eventSeries[seriesSlug].title,
    years: await loadEventSeriesYears(seriesSlug, args),
  };
};

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  if (loaderData == undefined) {
    return [];
  }

  const { title } = loaderData;
  return [
    { title: formatTitle(title) },
    { name: "description", content: `${title} の高嶺のなでしこの出演記録。` },
  ];
};

export default function SeriesPage() {
  const { title, years } = useLoaderData<typeof loader>();

  return <EventSeriesPage title={title} years={years} />;
}
