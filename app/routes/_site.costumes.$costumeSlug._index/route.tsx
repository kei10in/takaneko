import { clsx } from "clsx";
import {
  BsBoxArrowUpRight,
  BsCalendar,
  BsCameraFill,
  BsGeo,
  BsMicFill,
  BsPeopleFill,
} from "react-icons/bs";
import { Link, LoaderFunctionArgs, MetaFunction, useLocation, useNavigate } from "react-router";
import { Fragment } from "react/jsx-runtime";
import useSWR from "swr";
import { Breadcrumb } from "~/components/Breadcrumb.tsx";
import { ImagePreviewDialog } from "~/components/ImagePreviewDialog.tsx";
import { sectionHeading } from "~/components/styles.ts";
import { AllCostumes } from "~/features/costumes/costumes.ts";
import { getLiveCategory, liveCategoryColor } from "~/features/events/LiveCategory.ts";
import { LivesForCostume } from "~/features/stats/costumes/lives.ts";
import { displayDateWithDayOfWeek } from "~/utils/dateDisplay.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import type { Route } from "./+types/route.ts";
import { LiveSkeleton } from "./LiveSkeleton.tsx";
import { squareImageObjectPosition } from "./squareImageObjectPosition.ts";

export const meta: MetaFunction<typeof loader> = ({ loaderData }) => {
  const title = formatTitle(loaderData?.costume.name ?? "衣装が見つかりません。");

  return [{ title }, { name: "description", content: "高嶺のなでしこの楽曲" }];
};

export const loader = async ({ params }: LoaderFunctionArgs) => {
  const { costumeSlug } = params;

  if (costumeSlug == undefined) {
    throw new Response("", { status: 404 });
  }

  const costume = AllCostumes.find((x) => x.slug === costumeSlug);
  if (costume) {
    return { costume };
  }

  throw new Response("", { status: 404 });
};

export default function Component({ loaderData }: Route.ComponentProps) {
  const { costume } = loaderData;
  const image = costume.images?.[0];
  const galleryImages = costume.images?.slice(1) ?? [];
  const location = useLocation();
  const navigate = useNavigate();
  const closeDialog = () => navigate(".", { replace: true, preventScrollReset: true });

  const { data, isLoading } = useSWR(`costumes/${costume.slug}/lives.json`, async () => {
    const response = await fetch(`/data/costumes/${costume.slug}/lives.json`);
    if (!response.ok) {
      return undefined;
    }

    const json = await response.json();
    const result = LivesForCostume.safeParse(json);
    if (result.error) {
      return undefined;
    }
    return result.data;
  });

  const lives = data?.lives ?? [];
  const meetAndGreets = data?.meetAndGreets ?? [];

  return (
    <div>
      <div className="container mx-auto lg:max-w-5xl">
        {image && (
          <div>
            <img src={image.path} alt={costume.name} className="aspect-4/3 w-full object-cover" />
            <p className="p-1 text-right text-xs text-gray-400">
              <Link
                to={image.ref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1"
              >
                <span>画像の引用元</span>
                <BsBoxArrowUpRight />
              </Link>
            </p>
          </div>
        )}

        <div className="px-4">
          <Breadcrumb
            items={[
              { label: "たかねこの", to: "/" },
              { label: "衣装", to: "/costumes" },
            ]}
          />
        </div>

        <section className="my-8 space-y-8 px-4 py-12">
          <h1 className="page-heading mb-6">{costume.name}</h1>

          <section className="mt-8">
            <h2
              className={sectionHeading("sticky top-0 bg-white/90 py-2 lg:top-(--header-height)")}
            >
              <span className="flex items-center gap-2">
                <BsMicFill className="inline-block text-gray-400" />
                <span>ライブ</span>
              </span>
            </h2>

            <ul className="mt-4 space-y-2">
              {isLoading &&
                [1, 2, 3].map((x) => (
                  <li key={x}>
                    <LiveSkeleton />
                  </li>
                ))}
              {!isLoading && lives.length == 0 && (
                <li>
                  <p className="p-1 text-gray-500">
                    この衣装を着用したライブが見つかりませんでした。
                  </p>
                </li>
              )}
              {lives.map(({ event: e, acts }, i) => (
                <Fragment key={i}>
                  {acts.map((act, j) => {
                    return (
                      <li key={j}>
                        <div className="flex items-stretch gap-2 p-1">
                          <div
                            className={clsx(
                              "w-1 flex-none rounded-full",
                              e.liveType == undefined
                                ? "bg-gray-300"
                                : liveCategoryColor(getLiveCategory(e.liveType)),
                            )}
                          />
                          <div className="text-xs">
                            <p className="text-sm">
                              <Link to={`/events/${e.slug}`}>
                                {act.actTitle ? `${e.title} - ${act.actTitle}` : e.title}
                              </Link>
                            </p>
                            <p className="flex items-center gap-1 text-gray-400">
                              <BsCalendar className="inline flex-none text-xs" />
                              <span className="line-clamp-1">
                                {displayDateWithDayOfWeek(e.date)}
                              </span>
                            </p>
                            <p className="flex items-center gap-1 text-gray-400">
                              <BsGeo className="inline flex-none text-xs" />
                              <span className="line-clamp-1">
                                {e.region} {e.location}
                              </span>
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </Fragment>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2
              className={sectionHeading("sticky top-0 bg-white/90 py-2 lg:top-(--header-height)")}
            >
              <span className="flex items-center gap-2">
                <BsPeopleFill className="inline-block text-gray-400" />
                <span>対面イベント</span>
              </span>
            </h2>

            <ul className="mt-4 space-y-2">
              {isLoading &&
                [1, 2, 3].map((x) => (
                  <li key={x}>
                    <LiveSkeleton />
                  </li>
                ))}
              {!isLoading && meetAndGreets.length == 0 && (
                <li>
                  <p className="p-1 text-gray-500">
                    この衣装に関連する対面イベントが見つかりませんでした。
                  </p>
                </li>
              )}
              {meetAndGreets.map(({ event }, i) => {
                return (
                  <li key={i}>
                    <div className="flex items-stretch gap-2 p-1">
                      <div
                        className={clsx(
                          "w-1 flex-none rounded-full",
                          event.liveType == undefined
                            ? "bg-gray-300"
                            : liveCategoryColor(getLiveCategory(event.liveType)),
                        )}
                      />
                      <div className="text-xs">
                        <p className="text-sm">
                          <Link to={`/events/${event.slug}`}>{event.title}</Link>
                        </p>
                        <p className="flex items-center gap-1 text-gray-400">
                          <BsCalendar className="inline flex-none text-xs" />
                          <span className="line-clamp-1">
                            {displayDateWithDayOfWeek(event.date)}
                          </span>
                        </p>
                        <p className="flex items-center gap-1 text-gray-400">
                          <BsGeo className="inline flex-none text-xs" />
                          <span className="line-clamp-1">
                            {event.region} {event.location}
                          </span>
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {galleryImages.length > 0 && (
            <section className="mt-8">
              <h2
                className={sectionHeading("sticky top-0 bg-white/90 py-2 lg:top-(--header-height)")}
              >
                <span className="flex items-center gap-2">
                  <BsCameraFill className="inline-block text-gray-400" />
                  <span>ギャラリー</span>
                </span>
              </h2>

              <ul className="-mx-4 mt-4 grid grid-cols-3 gap-1 sm:grid-cols-4">
                {galleryImages.map(({ path, ref, square }, i) => {
                  return (
                    <li key={i}>
                      <Link to={`#photo-${i}`} replace={true} preventScrollReset={true}>
                        <img
                          src={path}
                          alt="コスチュームの他の画像"
                          className="block aspect-square w-full object-cover"
                          style={{
                            objectPosition: squareImageObjectPosition(square),
                          }}
                        />
                      </Link>

                      <ImagePreviewDialog
                        open={location.hash == `#photo-${i}`}
                        onClose={closeDialog}
                        imageSrc={path}
                        imageAlt="コスチューム画像の拡大表示"
                        sourceUrl={ref}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </section>
      </div>
    </div>
  );
}
