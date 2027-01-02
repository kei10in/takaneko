import { clsx } from "clsx";
import { IconType } from "react-icons";
import { BsCalendar3, BsPerson, BsPersonSlash } from "react-icons/bs";
import {
  HiChevronLeft,
  HiChevronRight,
  HiOutlineArrowTopRightOnSquare,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineLink,
  HiOutlineMapPin,
  HiOutlineSignal,
  HiOutlineTicket,
} from "react-icons/hi2";
import {
  href,
  Link,
  LoaderFunctionArgs,
  MetaFunction,
  redirect,
  useLoaderData,
  useLocation,
  useNavigate,
} from "react-router";
import useSWR from "swr";
import { Breadcrumb } from "~/components/Breadcrumb.tsx";
import { ImageCarousel } from "~/components/ImageCarousel.tsx";
import { ImagePreviewDialog } from "~/components/ImagePreviewDialog.tsx";
import { Mdx } from "~/components/Mdx.tsx";
import { EventMetaChips } from "~/features/calendars/EventMetaChips.tsx";
import { EventTypeLabel } from "~/features/calendars/EventTypeLabel.tsx";
import { calendarMonthHref, dateHref } from "~/features/calendars/utils.ts";
import { allEventSeries } from "~/features/event-series/eventSeries.ts";
import { Events } from "~/features/events/events.ts";
import { EventType } from "~/features/events/EventType.ts";
import { twitterCard } from "~/features/events/twitterCard.ts";
import { findMemberOrGroupDescription } from "~/features/profile/profile.ts";
import { eventIcsFile } from "~/features/site-resources/eventIcs.ts";
import { canonicalUrl } from "~/metadata/canonicalUrl.ts";
import { ldJsonEventDocument } from "~/metadata/ldJsonEventDocument.ts";
import { displayDateWithDayOfWeek, displayMonth } from "~/utils/dateDisplay.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import { LdJsonMeta } from "~/utils/jsonLd/react-router.ts";
import { findMemberDescription } from "../../features/profile/members.ts";
import { EventDetails } from "./EventDetails.tsx";
import { EventOverview } from "./EventOverview.tsx";
import { eventSlugRedirects } from "./eventSlugRedirects.ts";
import { makePageDescription } from "./makePageDescription.ts";
import { MeetAndGreetTimeSchedule } from "./TimeScheduleForMeetAndGreet.tsx";

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  const eventMeta = loaderData?.eventMeta;

  const title = eventMeta?.title ?? eventMeta?.summary ?? "スケジュール";
  const description =
    eventMeta == undefined
      ? "高嶺のなでしこの非公式スケジュールです。"
      : (eventMeta.description ?? makePageDescription(eventMeta));
  const formattedTitle = formatTitle(title);
  const canonical =
    loaderData == undefined
      ? undefined
      : canonicalUrl(href("/events/:eventSlug", { eventSlug: loaderData.slug }));
  const jsonLd =
    eventMeta == undefined || canonical == undefined
      ? undefined
      : LdJsonMeta(
          ldJsonEventDocument({
            event: eventMeta,
            canonicalUrl: canonical,
            name: formattedTitle,
            description,
          }),
        );

  return [
    { title: formattedTitle },
    { name: "description", content: description },
    ...(eventMeta == undefined ? [] : twitterCard(eventMeta)),
    ...(jsonLd == undefined ? [] : [jsonLd]),
  ];
};

export const loader = async ({ params, url }: LoaderFunctionArgs) => {
  const { eventSlug } = params;

  if (eventSlug == undefined) {
    throw new Response("", { status: 404 });
  }

  const event = await Events.importEventModuleBySlug(eventSlug);
  if (event == undefined) {
    const targetSlug = eventSlugRedirects.find(([oldSlug]) => oldSlug === eventSlug)?.[1];
    if (
      targetSlug != undefined &&
      (await Events.importEventModuleBySlug(targetSlug)) != undefined
    ) {
      throw redirect(href("/events/:eventSlug", { eventSlug: targetSlug }) + url.search, 301);
    }

    throw new Response("", { status: 404 });
  }

  const { previous, next } = await Events.importAdjacentEvents(event);
  const relatedSeries = allEventSeries
    .filter(({ keyword }) => event.meta.keywords.includes(keyword))
    .map(({ slug, keyword }) => ({ slug, keyword }));

  return {
    slug: event.slug,
    eventMeta: event.meta,
    relatedSeries,
    previous: previous && {
      slug: previous.slug,
      title: previous.meta.title ?? previous.meta.summary,
      date: previous.meta.date,
    },
    next: next && {
      slug: next.slug,
      title: next.meta.title ?? next.meta.summary,
      date: next.meta.date,
    },
  };
};

export default function EventPage() {
  const { slug, eventMeta, relatedSeries, previous, next } = useLoaderData<typeof loader>();
  const d = NaiveDate.parseUnsafe(eventMeta.date);
  const m = d.naiveMonth();

  const location = useLocation();
  const navigate = useNavigate();

  // Content は React Component なため `loader` から渡すことができず SSR できない。
  const { data } = useSWR(slug, (x) => Events.importEventModuleBySlug(x));
  const Content = data?.Content;

  // `to` として文字列 "." だけを渡すと `?index` が付いてしまうのを防振するために、
  // `To` のオブジェクトを渡す。
  const close = () => navigate({ pathname: "." }, { replace: true, preventScrollReset: true });

  return (
    <div className="container mx-auto mb-6 lg:max-w-4xl">
      <div className="px-4 py-4">
        <Breadcrumb
          items={[
            { label: "スケジュール", to: "/calendar" },
            { label: displayMonth(m), to: calendarMonthHref(m) },
            { label: `${d.day.toString().padStart(2, "0")}日`, to: dateHref(d) },
          ]}
        />
      </div>

      <div>
        {eventMeta.images.length > 0 && (
          <ImageCarousel
            images={eventMeta.images.map((img, i) => ({
              src: img.path,
              alt: `アイキャッチ ${i + 1}`,
              to: `#photo-${i}`,
              replace: true,
              preventScrollReset: true,
            }))}
          />
        )}

        <div className="my-8 space-y-4">
          <div className="space-y-1">
            <div className="px-4">
              <EventTypeLabel category={eventMeta.category} />
            </div>

            <h1 className="px-4 pb-1.5 text-3xl font-bold">
              <span>{eventMeta.title ?? eventMeta.summary}</span>
            </h1>
          </div>
          <div className="space-y-3">
            <FieldWithIcon className="px-5" icon={HiOutlineCalendarDays}>
              <p>{displayDateWithDayOfWeek(d)}</p>
            </FieldWithIcon>

            {(eventMeta.category == EventType.LIVE || eventMeta.category == EventType.FASHION) &&
              (eventMeta.open || eventMeta.start) && (
                <FieldWithIcon className="px-5" icon={HiOutlineClock}>
                  {eventMeta.open && eventMeta.start && (
                    <p>
                      開場: {eventMeta.open} / 開演: {eventMeta.start}
                    </p>
                  )}
                  {eventMeta.open && !eventMeta.start && <p>開場: {eventMeta.open}</p>}
                  {!eventMeta.open && eventMeta.start && <p>開演: {eventMeta.start}</p>}

                  {eventMeta.end && <p className="text-sm">終演: {eventMeta.end}</p>}
                </FieldWithIcon>
              )}

            {/* EventType.OTHER は何が来るかわからないため、一旦 LIVE とは別実装にしておく */}
            {eventMeta.category == EventType.OTHER && (eventMeta.open || eventMeta.start) && (
              <FieldWithIcon className="px-5" icon={HiOutlineClock}>
                {eventMeta.open && eventMeta.start && (
                  <p>
                    開場: {eventMeta.open} / 開演: {eventMeta.start}
                  </p>
                )}
                {eventMeta.open && !eventMeta.start && <p>開場: {eventMeta.open}</p>}
                {!eventMeta.open && eventMeta.start && <p>開演: {eventMeta.start}</p>}

                {eventMeta.end && <p className="text-sm">終演: {eventMeta.end}</p>}
              </FieldWithIcon>
            )}

            {eventMeta.category == EventType.TV ||
              eventMeta.category == EventType.RADIO ||
              (eventMeta.category == EventType.STREAMING && eventMeta.start && (
                <FieldWithIcon className="px-5" icon={HiOutlineClock}>
                  <p>
                    {eventMeta.start} 〜 {eventMeta.end}
                  </p>
                </FieldWithIcon>
              ))}

            {eventMeta.location && (
              <FieldWithIcon className="px-5" icon={HiOutlineMapPin}>
                {eventMeta.region === "Web" || eventMeta.region === "配信" ? (
                  <span>{eventMeta.location}</span>
                ) : (
                  <Link
                    className="block space-x-1"
                    to={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventMeta.location)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="underline">{eventMeta.location}</span>
                    <HiOutlineArrowTopRightOnSquare className="inline-block size-4" />
                  </Link>
                )}
              </FieldWithIcon>
            )}

            {eventMeta.link && (
              <FieldWithIcon className="px-5" icon={HiOutlineLink}>
                <Link
                  className="block space-x-1"
                  to={eventMeta.link.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="underline">{eventMeta.link.text}</span>
                  <HiOutlineArrowTopRightOnSquare className="inline-block size-4" />
                </Link>
              </FieldWithIcon>
            )}

            {eventMeta.ticket && (
              <FieldWithIcon className="px-5" icon={HiOutlineTicket}>
                <Link
                  className="block space-x-1"
                  to={eventMeta.ticket}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="underline">チケット</span>
                  <HiOutlineArrowTopRightOnSquare className="inline-block size-4" />
                </Link>
              </FieldWithIcon>
            )}

            {eventMeta.streamings.length > 0 && (
              <FieldWithIcon className="px-5" icon={HiOutlineSignal}>
                {eventMeta.streamings.map((streaming, i) => (
                  <Link
                    key={i}
                    className="block space-x-1"
                    to={streaming.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="underline">{streaming.text}</span>
                    <HiOutlineArrowTopRightOnSquare className="inline-block size-4" />
                  </Link>
                ))}
              </FieldWithIcon>
            )}

            {eventMeta.present != undefined && eventMeta.present.length != 0 && (
              <FieldWithIcon className="px-5" icon={BsPerson}>
                {eventMeta.present.map((n) => findMemberOrGroupDescription(n).name).join(" / ")}
              </FieldWithIcon>
            )}

            {eventMeta.absent != undefined && eventMeta.absent.length != 0 && (
              <FieldWithIcon className="px-5" icon={BsPersonSlash}>
                {eventMeta.absent.map((n) => findMemberDescription(n).name).join(" / ")}
              </FieldWithIcon>
            )}
          </div>

          <EventMetaChips
            className="px-5"
            category={eventMeta.category}
            liveType={eventMeta.liveType}
            meetAndGreetTypes={eventMeta.meetAndGreetTypes}
          />
        </div>
      </div>

      <article className="mb-4 max-w-none px-4">
        <EventDetails acts={eventMeta.acts} />

        <EventOverview timetables={eventMeta.timetables} goods={eventMeta.goods} />

        {eventMeta.meetAndGreet != undefined && (
          <MeetAndGreetTimeSchedule
            date={d}
            title={eventMeta.meetAndGreet?.title}
            sessions={eventMeta.meetAndGreet.sessions}
          />
        )}

        {Content != undefined && <Mdx Content={Content} />}

        {eventMeta.links.length > 0 && (
          <section>
            <h2 className="section-heading mt-6 mb-4 border-b border-gray-200 pb-1">リンク</h2>
            <ul className="mt-1 mb-3 list-disc space-y-1 pl-8 text-base leading-snug">
              {eventMeta.links.map((link, i) => (
                <li key={i} className="my-0 marker:text-gray-400">
                  <Link
                    className="text-nadeshiko-950"
                    to={link.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {link.text}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      <div className="mx-4 mt-18 mb-12 rounded-md bg-zinc-50 px-4 py-3">
        <p className="text-center text-base text-zinc-500">
          気になったイベントを iPhone や Android のカレンダーに登録できます。
        </p>
        <Link
          className="button button-white mx-auto mt-3 flex w-fit items-center gap-1.5"
          to={eventIcsFile(slug).href}
          reloadDocument
          discover="none"
        >
          <BsCalendar3 className="h-5 w-5" />
          <p>カレンダーに登録</p>
        </Link>
      </div>

      {relatedSeries.length > 0 && (
        <section aria-labelledby="related-event-series-heading" className="my-12 space-y-3 px-4">
          <h2 id="related-event-series-heading" className="text-lg text-zinc-900">
            関連イベント
          </h2>
          <ul className="flex flex-wrap items-center">
            {relatedSeries.map(({ slug: seriesSlug, keyword }) => (
              <li key={seriesSlug}>
                <Link
                  className="flex h-10 w-fit items-center rounded-xl border border-zinc-300 bg-white px-4 text-sm leading-tight text-zinc-500 hover:bg-zinc-100 hover:text-zinc-600"
                  to={href("/events/series/:seriesSlug", { seriesSlug })}
                >
                  <span>#</span>
                  <span>{keyword}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="イベントの移動" className="px-4">
        <div className="mt-2 flex flex-nowrap items-stretch border-y border-zinc-200">
          {previous && (
            <Link
              className={clsx(
                "flex flex-1 items-center gap-2 py-3 transition-colors hover:bg-zinc-50",
                "justify-start pr-2 text-start",
              )}
              to={href("/events/:eventSlug", { eventSlug: previous.slug })}
              rel="prev"
            >
              <HiChevronLeft aria-hidden="true" className="size-6 shrink-0 text-zinc-400" />
              <div>
                <p className="text-sm text-zinc-400">前のイベント</p>
                <p className="line-clamp-2 min-h-[2lh] text-base leading-snug">{previous.title}</p>
                <p className="mt-auto text-sm leading-loose text-zinc-400">
                  <time dateTime={previous.date}>{displayDateWithDayOfWeek(previous.date)}</time>
                </p>
              </div>
            </Link>
          )}

          <div className="relative w-px">
            <div className="absolute inset-0 flex w-px items-center">
              <div className="h-80/100 w-px bg-zinc-100" />
            </div>
          </div>

          {next && (
            <Link
              className={clsx(
                "flex flex-1 items-center gap-2 py-3 transition-colors hover:bg-zinc-50",
                "justify-end pl-2 text-end",
              )}
              to={href("/events/:eventSlug", { eventSlug: next.slug })}
              rel="next"
            >
              <div>
                <p className="flex items-center justify-end gap-1 text-sm text-zinc-400 sm:text-sm">
                  次のイベント
                </p>
                <p className="line-clamp-2 min-h-[2lh] text-base leading-snug">{next.title}</p>
                <p className="mt-auto text-sm leading-loose text-zinc-400">
                  <time dateTime={next.date}>{displayDateWithDayOfWeek(next.date)}</time>
                </p>
              </div>
              <HiChevronRight aria-hidden="true" className="size-6 shrink-0 text-zinc-400" />
            </Link>
          )}
        </div>
        <p className="mt-3 text-right">
          <Link
            className="underline"
            to={{ pathname: calendarMonthHref(m), hash: `#${d.toString()}` }}
          >
            スケジュールに戻る
          </Link>
        </p>
      </nav>

      {eventMeta.images.map((img, i) => (
        <ImagePreviewDialog
          key={i}
          open={location.hash == `#photo-${i}`}
          onClose={close}
          imageSrc={img.path}
          imageAlt="プレビュー"
          sourceUrl={img.ref}
        />
      ))}

      {eventMeta.timetables.map((tt, i) => {
        return (
          <ImagePreviewDialog
            key={i}
            open={location.hash == `#timetable-${i}`}
            onClose={close}
            imageSrc={tt.path}
            imageAlt="プレビュー"
            sourceUrl={tt.ref}
          />
        );
      })}
    </div>
  );
}

interface Props {
  className?: string;
  icon: IconType;
  children?: React.ReactNode;
}

const FieldWithIcon = (props: Props) => {
  const { className, icon: Icon, children } = props;

  return (
    <div className={clsx("flex items-start gap-2", className)}>
      <div>
        <Icon className="size-6 text-zinc-400" />
      </div>
      <div className="py-0.5 leading-tight">{children}</div>
    </div>
  );
};
