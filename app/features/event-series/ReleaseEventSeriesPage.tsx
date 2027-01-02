import { useMemo } from "react";
import { href, useLocation } from "react-router";
import { Breadcrumb } from "~/components/Breadcrumb.tsx";
import { eventSeriesIndexTitle, type EventSeriesEntry } from "./eventSeries.ts";
import { ReleaseEventListItem } from "./ReleaseEventListItem.tsx";

interface Props {
  title: string;
  keyword: string;
  entries: EventSeriesEntry[];
}

export function ReleaseEventSeriesPage(props: Props) {
  const { title, keyword, entries } = props;

  const { pathname } = useLocation();

  const sortedEntries = useMemo(
    () => entries.toSorted((a, b) => a.date.localeCompare(b.date)),
    [entries],
  );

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

      <div className="page-box space-y-10">
        <div className="px-4">
          <p className="text-base font-semibold text-zinc-400">リリース イベント</p>
          <h1 className="page-heading mt-1">{title}</h1>
        </div>

        <ul className="rounded-xl bg-white px-4">
          {sortedEntries.map((event) => (
            <li key={event.slug} className="group/timeline-item">
              <ReleaseEventListItem event={event} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
