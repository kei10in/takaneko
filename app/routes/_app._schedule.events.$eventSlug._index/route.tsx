import { clsx } from "clsx";
import { IconType } from "react-icons";
import { BsCalendar3, BsPerson, BsPersonSlash } from "react-icons/bs";
import {
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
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

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const { eventSlug } = params;

  if (eventSlug == undefined) {
    throw new Response("", { status: 404 });
  }

  const event = await Events.importEventModuleBySlug(eventSlug);
  if (event == undefined) {
    throw new Response("", { status: 404 });
  }

  const { previous, next } = await Events.importAdjacentEvents(event);

  return {
    slug: event.slug,
    eventMeta: event.meta,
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
  const { slug, eventMeta, previous, next } = useLoaderData<typeof loader>();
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
    <div className="container mx-auto lg:max-w-4xl">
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
                <Link
                  className="block space-x-1"
                  to={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventMeta.location)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="underline">{eventMeta.location}</span>
                  <HiOutlineArrowTopRightOnSquare className="inline-block size-4" />
                </Link>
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

      <div className="my-20 px-4">
        <Link
          className="button mx-auto flex w-fit items-center gap-1.5"
          to={eventIcsFile(slug).href}
          reloadDocument
          discover="none"
        >
          <BsCalendar3 className="h-5 w-5" />
          <p>カレンダーに登録</p>
        </Link>
      </div>

      <nav aria-label="イベントの移動" className="grid grid-cols-2 gap-2 px-4 pb-12 sm:gap-3">
        {previous && (
          <Link
            className="flex flex-col gap-1 rounded-xl border border-zinc-200 px-2.5 py-3 wrap-anywhere hover:bg-zinc-50 sm:px-4"
            to={href("/events/:eventSlug", { eventSlug: previous.slug })}
            rel="prev"
          >
            <span className="flex items-center gap-1 text-xs text-zinc-500 sm:text-sm">
              <HiOutlineArrowLeft aria-hidden="true" className="size-4 shrink-0" />
              <span>前のイベント</span>
            </span>
            <span className="text-sm leading-snug font-semibold sm:text-base">
              {previous.title}
            </span>
            <time className="mt-auto text-xs text-zinc-500 sm:text-sm" dateTime={previous.date}>
              {displayDateWithDayOfWeek(previous.date)}
            </time>
          </Link>
        )}
        {next && (
          <Link
            className="col-start-2 flex flex-col gap-1 rounded-xl border border-zinc-200 px-2.5 py-3 text-right wrap-anywhere hover:bg-zinc-50 sm:px-4"
            to={href("/events/:eventSlug", { eventSlug: next.slug })}
            rel="next"
          >
            <span className="flex items-center justify-end gap-1 text-xs text-zinc-500 sm:text-sm">
              <span>次のイベント</span>
              <HiOutlineArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </span>
            <span className="text-sm leading-snug font-semibold sm:text-base">{next.title}</span>
            <time className="mt-auto text-xs text-zinc-500 sm:text-sm" dateTime={next.date}>
              {displayDateWithDayOfWeek(next.date)}
            </time>
          </Link>
        )}
        <Link
          className="button col-span-2 mx-auto flex w-fit items-center gap-1.5"
          to={{ pathname: calendarMonthHref(m), hash: `#${d.toString()}` }}
        >
          <HiOutlineCalendarDays aria-hidden="true" className="size-5" />
          カレンダーに戻る
        </Link>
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

interface FieldWithIconProps {
  className?: string;
  icon: IconType;
  children?: React.ReactNode;
}

const FieldWithIcon: React.FC<FieldWithIconProps> = (props: FieldWithIconProps) => {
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
