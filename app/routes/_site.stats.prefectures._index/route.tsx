import { useLoaderData } from "react-router";
import { cloudflareContext } from "~/cloudflare-context.ts";
import { Breadcrumb } from "~/components/Breadcrumb.tsx";
import { BarChart } from "~/components/charts/BarChart.tsx";
import { pageBox, pageHeading } from "~/components/styles.ts";
import { PrefectureStatsData } from "~/features/stats/prefectures/prefectureStatsData.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import type { Route } from "./+types/route.ts";

export const meta: Route.MetaFunction = () => {
  return [
    { title: formatTitle("都道府県別ライブ開催数") },
    {
      name: "description",
      content:
        "高嶺のなでしこ（たかねこ）が各都道府県で開催したライブや全国ツアー、リリースイベント（リリイベ）の回数を集計し、グラフで公開しています。",
    },
  ];
};

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const url = new URL("/data/stats/prefectures.json", request.url).toString();
  const response = await context.get(cloudflareContext).env.ASSETS.fetch(url);
  if (!response.ok) {
    throw new Response("Prefecture statistics are not found.", { status: 500 });
  }
  const json: unknown = await response.json();
  const result = PrefectureStatsData.safeParse(json);
  if (!result.success) {
    throw new Response("Invalid prefecture statistics.", { status: 500 });
  }
  return { data: result.data };
};

export default function Component() {
  const { data } = useLoaderData<typeof loader>();
  const chartData = data
    .filter(({ name }) => name !== "東京")
    .map(({ name, count }) => ({ key: name, value: count }));

  return (
    <div className="container mx-auto lg:max-w-5xl">
      <div className="px-4 py-1">
        <Breadcrumb
          items={[
            { label: "たかねこの", to: "/" },
            { label: "統計", to: "/stats" },
          ]}
        />
      </div>

      <section className={pageBox("px-4")}>
        <h1 className={pageHeading()}>都道府県別ライブ開催数</h1>

        <p className="mt-8 text-sm">
          各都道府県でのライブ開催回数を集計したグラフです。東京は除外しています。
        </p>
        <p className="text-sm">
          同じ日のイベントで複数回ステージがあった場合や、一部と二部に分かれているライブであっても 1
          回としてカウントしています。
          同じ日に複数の場所でステージをしている場合は、それぞれにカウントしています。
        </p>

        <div className="mt-4">
          <BarChart data={chartData} />
        </div>
      </section>
    </div>
  );
}
