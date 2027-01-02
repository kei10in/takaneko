import { cleanup, render, screen, within } from "@testing-library/react";
import {
  createMemoryRouter,
  isRouteErrorResponse,
  RouterProvider,
  useRouteError,
} from "react-router";
import { afterEach, expect, it } from "vitest";
import type { EventSeriesEntry } from "~/features/event-series/eventSeries.ts";
import { eventSeriesAssetContext } from "~/utils/tests/eventSeries.ts";
import SeriesPage, { loader } from "./route.tsx";

afterEach(cleanup);

const festivalSeries = [
  { slug: "jam-expo", title: "@JAM EXPO" },
  { slug: "cho-natsuzome", title: "超NATSUZOME" },
  { slug: "roppongi-idol-festival", title: "六本木アイドルフェスティバル" },
  { slug: "idorise-festival", title: "IDORISE!! FESTIVAL" },
  { slug: "spark", title: "SPARK" },
  { slug: "kabukicho-up-gate", title: "歌舞伎町UP GATE↑↑" },
  { slug: "nig-fes", title: "NIG FES" },
];

const releaseSeries = [
  { slug: "a-world-in-our-colors", title: "2nd アルバム「A World in Our Colors」" },
  { slug: "miageru-tabi-ni-koi-o-suru", title: "1st アルバム「見上げるたびに、恋をする。」" },
  { slug: "im-your-idol", title: "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」" },
  { slug: "utsukushiku-ikiro", title: "メジャーデビューシングル「美しく生きろ / 恋を知った世界」" },
  { slug: "anti-fan", title: "1st シングル「アンチファン」" },
];

const renderSeries = (slug: string, getContext?: ReturnType<typeof eventSeriesAssetContext>) => {
  const router = createMemoryRouter(
    [
      {
        path: "/events/series/:seriesSlug",
        Component: SeriesPage,
        loader,
        HydrateFallback: () => null,
        ErrorBoundary: () => {
          const error = useRouteError();
          return <output>{isRouteErrorResponse(error) ? error.status : "Error"}</output>;
        },
      },
    ],
    { initialEntries: [`/events/series/${slug}`], getContext },
  );
  render(<RouterProvider router={router} />);
};

it.each(festivalSeries)("$title の開催回から詳細ページに進める", async ({ slug, title }) => {
  renderSeries(
    slug,
    eventSeriesAssetContext(slug, [
      {
        slug: "2026-08-02_テスト公演",
        date: "2026-08-02",
        title: "テスト公演",
        category: "LIVE",
      },
    ]),
  );

  await screen.findByRole("heading", { name: title, level: 1 });
  const link = within(screen.getByRole("list")).getByRole<HTMLAnchorElement>("link", {
    name: /テスト公演/u,
  });
  expect(decodeURIComponent(link.pathname)).toBe("/events/2026-08-02_テスト公演");
});

it.each(releaseSeries)(
  "$title の開催回を年をまたいで古い順に表示し、各開催回へ移動できる",
  async ({ slug, title }) => {
    const entries: EventSeriesEntry[] = [
      {
        slug: "2026-08-02_青空ホール",
        date: "2026-08-02",
        title: "テスト作品のリリースイベント",
        location: "青空ホール",
        category: "RELEASE_EVENT",
        meetAndGreetTypes: ["握手会"],
        isMakeup: false,
      },
      {
        slug: "2025-12-31_南町ホール",
        date: "2025-12-31",
        title: "前年のリリースイベント",
        category: "RELEASE_EVENT",
      },
      {
        slug: "2026-08-01_西町ホール",
        date: "2026-08-01",
        title: "詳細なしのリリースイベント",
        location: "西町ホール",
        category: "RELEASE_EVENT",
      },
    ];
    renderSeries(slug, eventSeriesAssetContext(slug, entries));

    await screen.findByRole("heading", { name: title, level: 1 });
    const list = within(screen.getByRole("list"));
    const links = list.getAllByRole<HTMLAnchorElement>("link");
    expect(links).toEqual([
      list.getByRole("link", { name: /^12\/31 \(水\) 2025年$/u }),
      list.getByRole("link", { name: /^8\/1 \(土\) 2026年 西町ホール$/u }),
      list.getByRole("link", { name: /^8\/2 \(日\) 2026年 握手会 青空ホール$/u }),
    ]);
    expect(links.map((link) => decodeURIComponent(link.pathname))).toEqual([
      "/events/2025-12-31_南町ホール",
      "/events/2026-08-01_西町ホール",
      "/events/2026-08-02_青空ホール",
    ]);
  },
);

it.each(["unregistered", "constructor"])("未登録のシリーズ %s は404になる", async (slug) => {
  renderSeries(slug);

  expect((await screen.findByRole("status")).textContent).toBe("404");
});
