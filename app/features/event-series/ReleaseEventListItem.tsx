import { GiMicrophone } from "react-icons/gi";
import { href, Link } from "react-router";
import { ThumbnailImage } from "~/components/thumbnail-image/ThumbnailImage";
import { displayDateWithDayOfWeek } from "~/utils/dateDisplay";
import { EventSeriesEntry } from "./eventSeries";

interface Props {
  event: EventSeriesEntry;
}

export const ReleaseEventListItem = (props: Props) => {
  const { event } = props;

  const isLive = event.category === "LIVE" || event.liveType != undefined;

  const title =
    event.category === "RELEASE_EVENT"
      ? [...(isLive ? ["ライブ"] : []), ...(event.meetAndGreetTypes ?? [])].join(" / ")
      : event.title;

  return (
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
        <span className="block font-semibold text-zinc-900">{title}</span>
        {event.location && <span className="block text-sm text-zinc-600">{event.location}</span>}
      </div>
    </Link>
  );
};
