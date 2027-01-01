import { HiChevronRight } from "react-icons/hi2";
import { href, Link, MetaFunction } from "react-router";
import {
  eventFesSeries,
  eventHostedSeries,
  eventReleaseSeries,
  eventSeriesIndexTitle,
  eventTours,
} from "~/features/event-series/eventSeries.ts";
import { eventSeriesPageMeta } from "~/features/event-series/eventSeriesMeta.ts";

export const meta: MetaFunction = ({ location }) =>
  eventSeriesPageMeta(
    {
      pageTitle: eventSeriesIndexTitle,
      pageDescription:
        "高嶺のなでしこのライブ・イベントをシリーズ別にまとめました。ツアー、主催イベント、リリースイベント、フェス・対バンの開催・出演履歴を探せます。",
    },
    location.pathname,
  );

export default function EventSeriesIndex() {
  return (
    <div className="container mx-auto lg:max-w-4xl">
      <div className="page-box space-y-8 px-4">
        <div className="space-y-1">
          <h1 className="page-heading">{eventSeriesIndexTitle}</h1>
          <p className="page-description">
            ツアー、主催イベント、リリースイベント、フェス・対バンの開催・出演履歴をまとめました。現在試作中です。URL
            も含めて掲載内容は随時変更されます。
          </p>
        </div>
        <section aria-labelledby="event-tours-heading" className="space-y-4">
          <h2 id="event-tours-heading" className="section-heading">
            ツアー
          </h2>
          <SeriesLinks series={eventTours} />
        </section>
        <section aria-labelledby="event-hosted-heading" className="space-y-4">
          <h2 id="event-hosted-heading" className="section-heading">
            主催イベント
          </h2>
          <SeriesLinks series={eventHostedSeries} />
        </section>
        <section aria-labelledby="event-release-heading" className="space-y-4">
          <h2 id="event-release-heading" className="section-heading">
            リリースイベント
          </h2>
          <SeriesLinks series={eventReleaseSeries} />
        </section>
        <section aria-labelledby="event-fes-or-joint-heading" className="space-y-4">
          <h2 id="event-fes-or-joint-heading" className="section-heading">
            フェス・対バン
          </h2>
          <SeriesLinks series={eventFesSeries} />
        </section>
      </div>
    </div>
  );
}

interface Props {
  series: { slug: string; title: string }[];
}

function SeriesLinks(props: Props) {
  const { series } = props;

  return (
    <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
      {series.map(({ slug, title }) => (
        <li key={slug}>
          <Link
            className="inset-focus flex items-center justify-between gap-4 rounded-lg px-4 py-3 font-semibold text-zinc-900 hover:bg-zinc-50"
            to={href("/events/series/:seriesSlug", { seriesSlug: slug })}
          >
            {title}
            <HiChevronRight aria-hidden="true" className="size-5 shrink-0 text-zinc-400" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
