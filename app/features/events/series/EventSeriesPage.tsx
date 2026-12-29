import { href, Link } from "react-router";
import { displayDateWithDayOfWeek } from "~/utils/dateDisplay.ts";
import type { EventSeriesYear } from "./eventSeries.ts";

export function EventSeriesPage({ title, years }: { title: string; years: EventSeriesYear[] }) {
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
