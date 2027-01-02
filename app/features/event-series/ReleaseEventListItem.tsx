import { href, Link } from "react-router";
import { displayDayOfWeek } from "~/utils/dateDisplay.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import type { EventSeriesEntry } from "./eventSeries.ts";

interface Props {
  event: EventSeriesEntry;
}

export function ReleaseEventListItem(props: Props) {
  const { event } = props;

  const date = NaiveDate.parseUnsafe(event.date);
  const isLive = event.category === "LIVE" || event.liveType != undefined;

  const title =
    event.category === "RELEASE_EVENT"
      ? [...(isLive ? ["ライブ"] : []), ...(event.meetAndGreetTypes ?? [])].join(" / ")
      : event.title;

  return (
    <Link
      className="inset-focus flex items-start gap-x-2 rounded-lg hover:bg-zinc-50"
      to={href("/events/:eventSlug", { eventSlug: event.slug })}
    >
      <div className="flex w-20 flex-none justify-end">
        <time
          dateTime={event.date}
          className="shrink-0 py-3 text-right whitespace-nowrap tabular-nums"
        >
          <span className="block text-base leading-6 font-semibold text-zinc-900">
            {date.month}/{date.day}{" "}
            <span className="text-sm font-normal text-zinc-400">({displayDayOfWeek(date)})</span>
          </span>
          <span className="block text-sm text-zinc-400">{date.year}年</span>
        </time>
      </div>
      <div aria-hidden="true" className="flex w-3 shrink-0 flex-col items-center self-stretch">
        <div className="h-6 w-px shrink-0 bg-zinc-300 group-first/timeline-item:invisible" />
        <div className="relative w-px flex-1 bg-zinc-300 group-last/timeline-item:bg-transparent">
          <div className="absolute top-0 left-1/2 size-2.5 -translate-1/2 rounded-full bg-zinc-800 ring-2 ring-white" />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 items-start gap-2 py-3">
        <div className="min-w-0 wrap-anywhere">
          <span className="block text-base leading-6 font-semibold text-zinc-900">{title}</span>
          <span className="block text-base text-zinc-400">
            {event.location ? event.location : event.region}
          </span>
        </div>
      </div>
    </Link>
  );
}
