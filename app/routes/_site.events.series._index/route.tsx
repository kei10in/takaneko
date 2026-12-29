import { HiChevronRight } from "react-icons/hi2";
import { href, Link, MetaFunction } from "react-router";
import { eventSeries, eventSeriesIndexTitle } from "~/features/events/series/eventSeries.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";

export const meta: MetaFunction = () => [
  { title: formatTitle(eventSeriesIndexTitle) },
  { name: "description", content: "高嶺のなでしこの出演イベントをシリーズごとにまとめました。" },
];

export default function EventSeriesIndex() {
  return (
    <div className="container mx-auto lg:max-w-4xl">
      <div className="page-box space-y-8 px-4">
        <h1 className="page-heading">{eventSeriesIndexTitle}</h1>
        <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
          {eventSeries.map(({ slug, title: seriesTitle }) => (
            <li key={slug}>
              <Link
                className="inset-focus flex items-center justify-between gap-4 rounded-lg px-4 py-3 font-semibold text-zinc-900 hover:bg-zinc-50"
                to={href("/events/series/:seriesSlug", { seriesSlug: slug })}
              >
                {seriesTitle}
                <HiChevronRight aria-hidden="true" className="size-5 shrink-0 text-zinc-400" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
