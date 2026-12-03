import { clsx } from "clsx";
import { ReactNode } from "react";
import { BsBarChartLineFill } from "react-icons/bs";
import { HiArrowUpRight } from "react-icons/hi2";
import { Link } from "react-router";
import { CostumeBarChart } from "~/components/charts/CostumeBarChart.tsx";
import { sectionHeading } from "~/components/styles.ts";
import { OgpSiteName } from "~/constants.ts";
import { liveCategories } from "~/features/events/LiveCategory.ts";
import { calculateSongStatistics, elapsedSince } from "~/features/songs/statistics.ts";
import { canonicalUrl } from "~/metadata/canonicalUrl.ts";
import { useSongOutletContext } from "~/routes/_site.songs.$songSlug/useSongOutletContext.ts";
import { displayDate } from "~/utils/dateDisplay.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import type { Route } from "./+types/route.ts";
import { PerformanceHistory } from "./PerformanceHistory.tsx";
import { useBrowserToday } from "./useBrowserToday.ts";

export const meta: Route.MetaFunction = ({ matches, location }) => {
  const track = matches[2].loaderData?.track;
  if (track == undefined) {
    return [{ title: formatTitle("楽曲が見つかりません") }];
  }

  const title = formatTitle(`${track.name} - 楽曲統計`);
  const description = `高嶺のなでしこ「${track.name}」の楽曲統計。登録セットリストから集計した累計披露回数・順位・披露率、月別・年別の推移、ライブ種別・衣装・披露間隔を掲載しています。`;
  const canonical = canonicalUrl(location.pathname);
  const image = canonicalUrl("/takanekono-card.png");

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: canonical },
    { property: "og:site_name", content: OgpSiteName },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: canonical },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "ja_JP" },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:site", content: "@takanekofan" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
  ];
};

const number = (value: number) => value.toLocaleString("ja-JP");
const relativeDay = (date: string, today: NaiveDate) => {
  const days = today.differenceInDays(NaiveDate.parseUnsafe(date));
  return days === 0 ? "今日" : days > 0 ? `${number(days)} 日前` : `${number(-days)} 日後`;
};

export default function Component() {
  const { performances, isLoading } = useSongOutletContext();
  const today = useBrowserToday();

  if (isLoading || today == undefined) {
    return (
      <output className="flex flex-col items-center gap-3 px-4 py-20 text-sm text-zinc-500">
        <BsBarChartLineFill className="size-10 animate-pulse text-zinc-300" aria-hidden="true" />
        <span>統計データを読み込んでいます…</span>
      </output>
    );
  }
  if (performances == undefined) {
    return (
      <p className="px-4 py-12 text-center text-zinc-500">統計データを読み込めませんでした。</p>
    );
  }

  const statistics = calculateSongStatistics(performances);
  const first = statistics.first;
  const elapsed = first == undefined ? undefined : elapsedSince(first.date, today);
  const latest = statistics.latest;
  const firstEvent = first?.events.at(0);
  const latestEvent = latest?.events.at(0);
  const rate = performances.recentPerformanceRate;
  const ranking = performances.performanceRanking;
  const cameraCaptureAllowedCount = performances.cameraCaptureAllowedCount;
  const intervals = statistics.intervals;

  return (
    <div className="mt-8 space-y-12 px-4">
      <section aria-label="サマリー">
        <h2 className={sectionHeading("mb-4 py-2")}>サマリー</h2>
        <dl className="grid grid-cols-2 gap-3 lg:grid-flow-col lg:grid-cols-3 lg:grid-rows-2">
          <Statistic
            className="col-span-full lg:col-span-1 lg:row-span-2"
            label="累計披露回数"
            value={number(statistics.performanceCount)}
            unit="回"
          />
          <Statistic label="累計披露公演数" value={number(statistics.eventCount)} unit="公演" />
          <Statistic
            label="披露回数順位"
            value={ranking == undefined ? "—" : number(ranking.rank)}
            unit={ranking == undefined ? undefined : "位"}
            detail={
              ranking == undefined
                ? "集計データがありません。"
                : `全 ${number(ranking.songCount)} 曲`
            }
          />
          <Statistic
            label="直近の披露率"
            value={
              rate == undefined || rate.eventCount === 0
                ? "—"
                : ((rate.performedCount / rate.eventCount) * 100).toFixed(1)
            }
            unit={rate == undefined || rate.eventCount === 0 ? undefined : "%"}
            detail={
              rate == undefined
                ? "集計データがありません。"
                : rate.eventCount === 0
                  ? "集計対象の公演がありません。"
                  : `${rate.performedCount} / ${rate.eventCount} 公演`
            }
          />
          <Statistic
            label="撮影可能数"
            value={cameraCaptureAllowedCount == undefined ? "—" : number(cameraCaptureAllowedCount)}
            unit={cameraCaptureAllowedCount == undefined ? undefined : "回"}
          />
        </dl>
      </section>

      <section aria-label="披露回数の推移">
        <h2 className={sectionHeading("mb-4")}>披露回数の推移</h2>
        <PerformanceHistory
          lives={performances.lives}
          today={today}
          firstYear={first == undefined ? undefined : Number.parseInt(first.date, 10)}
        />
      </section>

      <section aria-label="ライブ種別">
        <h2 className={sectionHeading("mb-4")}>ライブ種別</h2>
        {statistics.liveCategories.length === 0 ? (
          <p className="text-sm text-zinc-500">この楽曲を披露したライブが見つかりませんでした。</p>
        ) : (
          <table className="w-full text-sm tabular-nums">
            <caption className="sr-only">ライブ種別ごとの披露回数と割合</caption>
            <thead className="border-b border-zinc-200 text-zinc-400">
              <tr>
                <th scope="col" className="py-2 text-left font-normal">
                  種別
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  披露回数
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  割合
                </th>
              </tr>
            </thead>
            <tbody>
              {statistics.liveCategories.map((item) => (
                <tr key={item.category ?? "unknown"} className="border-b border-zinc-100">
                  <th scope="row" className="py-3 text-left font-normal text-zinc-700">
                    {item.category == undefined ? "不明" : liveCategories[item.category].name}
                  </th>
                  <td className="py-3 text-right text-zinc-900">{number(item.count)}回</td>
                  <td className="py-3 text-right text-nadeshiko-900">
                    {item.percentage.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section aria-label="衣装">
        <h2 className={sectionHeading("mb-4")}>衣装</h2>
        {statistics.costumes.length === 0 ? (
          <p className="text-sm text-zinc-500">この楽曲を披露したライブが見つかりませんでした。</p>
        ) : (
          <CostumeBarChart costume={statistics.costumes} />
        )}
      </section>

      <section aria-label="披露間隔">
        <h2 className={sectionHeading("mb-2")}>披露間隔</h2>
        {statistics.costumes.length === 0 ? (
          <p className="text-sm text-zinc-500">この楽曲を披露したライブが見つかりませんでした。</p>
        ) : intervals == undefined ? (
          <p className="text-sm text-zinc-500">
            この楽曲を披露したライブがひとつしか見つかりませんでした。
          </p>
        ) : (
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Statistic label="平均の披露間隔" value={intervals.average.toFixed(1)} unit="日" />
            <Statistic label="最長の披露間隔" value={number(intervals.longest)} unit="日" />
          </dl>
        )}
      </section>

      <section aria-label="披露日">
        <h2 className={sectionHeading("mb-4")}>披露日</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <Statistic
              label="最近の披露"
              to={latestEvent == undefined ? undefined : `/events/${latestEvent.slug}`}
              value={
                latest == undefined ? (
                  "記録なし"
                ) : (
                  <time dateTime={latest.date}>{displayDate(latest.date)}</time>
                )
              }
              detail={latest == undefined ? undefined : relativeDay(latest.date, today)}
            />
          </div>
          <div>
            <Statistic
              label="初披露"
              to={firstEvent == undefined ? undefined : `/events/${firstEvent.slug}`}
              value={
                first == undefined ? (
                  "記録なし"
                ) : (
                  <time dateTime={first.date}>{displayDate(first.date)}</time>
                )
              }
              detail={
                elapsed == undefined
                  ? undefined
                  : elapsed.totalDays < 0
                    ? `初披露まであと${number(-elapsed.totalDays)}日`
                    : `${elapsed.years} 年 ${elapsed.days} 日前 / ${number(elapsed.totalDays)}日前`
              }
            />
          </div>
        </dl>
      </section>
    </div>
  );
}

const Statistic = ({
  className,
  label,
  value,
  unit,
  detail,
  to,
}: {
  className?: string;
  label: string;
  value: ReactNode;
  unit?: string;
  detail?: ReactNode;
  to?: string;
}) => {
  const card = (
    <div
      className={clsx(
        "relative space-y-1 rounded-2xl bg-zinc-50 p-4 in-[a:hover]:bg-zinc-100",
        className,
      )}
    >
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-2 line-clamp-1 text-2xl font-semibold text-zinc-800 tabular-nums">
        {value}
        {unit == undefined ? null : (
          <span className="ml-1 text-sm font-normal text-zinc-500">{unit}</span>
        )}
      </dd>
      <dd className="line-clamp-1 min-h-lh text-xs text-zinc-500">{detail}</dd>
    </div>
  );

  return to == undefined ? (
    card
  ) : (
    <Link to={to} className="relative block">
      {card}
      <HiArrowUpRight className="absolute top-4 right-4 size-4 text-zinc-400" aria-hidden="true" />
    </Link>
  );
};
