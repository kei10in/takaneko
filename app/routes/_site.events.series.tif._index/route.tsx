import { href, Link, MetaFunction, useLoaderData } from "react-router";
import { cloudflareContext } from "~/cloudflare-context.ts";
import { eventSeries, type EventSeriesYear } from "~/features/events/series/eventSeries.ts";
import { displayDateWithDayOfWeek } from "~/utils/dateDisplay.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import type { Route } from "./+types/route.ts";

const { title } = eventSeries.tif;

export const meta: MetaFunction = () => [
  { title: formatTitle(title) },
  { name: "description", content: `${title} の高嶺のなでしこの出演記録。` },
];

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const url = new URL("/data/events/series/tif.json", request.url).toString();
  const response = await context.get(cloudflareContext).env.ASSETS.fetch(url);
  if (!response.ok) {
    throw new Response("Event series index is not available.", { status: 500 });
  }
  return { years: await response.json<EventSeriesYear[]>() };
};

export default function TifPage() {
  const { years } = useLoaderData<typeof loader>();

  return (
    <div className="container mx-auto lg:max-w-4xl">
      <div className="page-box space-y-10 px-4">
        <h1 className="page-heading">{title}</h1>

        {years.map(({ year, events }) => (
          <section key={year} aria-labelledby={`year-${year}`} className="space-y-4">
            <h2 id={`year-${year}`} className="section-heading">
              {year}年
            </h2>
            <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
              {events.map((event) => (
                <li key={event.slug}>
                  <Link
                    className="inset-focus block rounded-lg px-4 py-3 hover:bg-zinc-50"
                    to={href("/events/:eventSlug", { eventSlug: event.slug })}
                  >
                    <time dateTime={event.date} className="block text-sm text-zinc-600">
                      {displayDateWithDayOfWeek(event.date)}
                    </time>
                    <span className="block font-semibold text-zinc-900">{event.title}</span>
                    {event.location && (
                      <span className="block text-sm text-zinc-600">{event.location}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
