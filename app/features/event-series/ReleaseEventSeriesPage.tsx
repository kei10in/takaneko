import { GiMicrophone } from "react-icons/gi";
import { href, Link, useLocation } from "react-router";
import { Breadcrumb } from "~/components/Breadcrumb.tsx";
import { ThumbnailImage } from "~/components/thumbnail-image/ThumbnailImage.tsx";
import { displayDateWithDayOfWeek } from "~/utils/dateDisplay.ts";
import { eventSeriesIndexTitle, type EventSeriesEntry } from "./eventSeries.ts";
import { groupEventSeriesEntriesByYear } from "./groupEventSeriesEntriesByYear.ts";

interface Props {
  title: string;
  keyword: string;
  entries: EventSeriesEntry[];
}

export function ReleaseEventSeriesPage(props: Props) {
  const { title, keyword, entries } = props;

  const { pathname } = useLocation();
  const entriesByYear = groupEventSeriesEntriesByYear(entries);

  return (
    <div className="container mx-auto lg:max-w-4xl">
      <nav aria-label="パンくずリスト" className="px-4 py-2">
        <Breadcrumb
          items={[
            { label: eventSeriesIndexTitle, to: href("/events/series") },
            { label: keyword, to: pathname },
          ]}
        />
      </nav>

      <div className="page-box space-y-10 px-4">
        <div>
          <p className="text-base font-semibold text-zinc-400">リリース イベント</p>
          <h1 className="page-heading mt-1">{title}</h1>
        </div>

        {entriesByYear.map(([year, events]) => (
          <section key={year} aria-labelledby={`year-${year}`} className="space-y-4">
            <h2 id={`year-${year}`} className="section-heading">
              {year}年
            </h2>
            <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
              {events.map((event) => (
                <li key={event.slug}>
                  <Link
                    className="inset-focus flex items-center gap-3 rounded-lg px-4 py-3 hover:bg-zinc-50"
                    to={href("/events/:eventSlug", { eventSlug: event.slug })}
                  >
                    <div aria-hidden="true" className="size-20 shrink-0 rounded-lg bg-zinc-100 p-1">
                      {event.imagePath != undefined ? (
                        <ThumbnailImage
                          src={event.imagePath}
                          alt=""
                          loading="lazy"
                          className="size-full object-contain"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-zinc-500">
                          <GiMicrophone className="text-3xl" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <time dateTime={event.date} className="block text-sm text-zinc-600">
                        {displayDateWithDayOfWeek(event.date)}
                      </time>
                      <span className="block font-semibold text-zinc-900">{event.title}</span>
                      {event.location && (
                        <span className="block text-sm text-zinc-600">{event.location}</span>
                      )}
                    </div>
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
