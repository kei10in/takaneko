import { cleanup, render, screen, within } from "@testing-library/react";
import {
  createMemoryRouter,
  isRouteErrorResponse,
  RouterProvider,
  useRouteError,
} from "react-router";
import { afterEach, expect, it } from "vitest";
import { eventSeriesTestContext } from "~/utils/tests/eventSeries.ts";
import SeriesPage, { loader } from "./route.tsx";

afterEach(cleanup);

const seriesPages = [
  {
    slug: "jam-expo",
    title: "@JAM EXPO",
    eventSlug: "2026-08-29_@JAM EXPO 2026",
    eventName: "@JAM EXPO 2026",
  },
  {
    slug: "cho-natsuzome",
    title: "超NATSUZOME",
    eventSlug: "2026-07-05_超NATSUZOME 2026 Day2",
    eventName: "超NATSUZOME 2026 Day2",
  },
  {
    slug: "roppongi-idol-festival",
    title: "六本木アイドルフェスティバル",
    eventSlug: "2026-07-26_六本木アイドルフェスティバル2026 Day2",
    eventName: "六本木アイドルフェスティバル2026 Day2",
  },
  {
    slug: "idorise-festival",
    title: "IDORISE!! FESTIVAL",
    eventSlug: "2025-03-09_IDORISE!! FESTIVAL 2025",
    eventName: "IDORISE!! FESTIVAL 2025",
  },
  {
    slug: "spark",
    title: "SPARK",
    eventSlug: "2026-09-23_SPARK 2026 in YAMANAKAKO",
    eventName: "SPARK 2026 in YAMANAKAKO",
  },
  {
    slug: "kabukicho-up-gate",
    title: "歌舞伎町UP GATE↑↑",
    eventSlug: "2026-05-04_歌舞伎町UP GATE↑↑2026",
    eventName: "歌舞伎町UP GATE↑↑2026",
  },
  {
    slug: "nig-fes",
    title: "NIG FES",
    eventSlug: "2026-03-27_NIG FES 2026",
    eventName: "NIG FES 2026",
  },
  {
    slug: "a-world-in-our-colors",
    title: "2nd アルバム「A World in Our Colors」",
    eventSlug: "2026-11-23_2nd アルバム「A World in Our Colors」リリースイベント",
    eventName: "2nd アルバム「A World in Our Colors」リリースイベント@横浜ワールドポーターズ",
  },
  {
    slug: "miageru-tabi-ni-koi-o-suru",
    title: "1st アルバム「見上げるたびに、恋をする。」",
    eventSlug: "2025-11-02_1st アルバム「見上げるたびに、恋をする。」リリースイベント@TFTホール",
    eventName: "1st アルバム「見上げるたびに、恋をする。」リリースイベント@TFTホール",
  },
  {
    slug: "im-your-idol",
    title: "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」",
    eventSlug:
      "2024-12-01_2ndシングル「I’M YOUR IDOL／アドレナリンゲーム」リリースイベント@阪急西宮ガーデンズ",
    eventName:
      "2nd シングル「I’M YOUR IDOL / アドレナリンゲーム」リリースイベント@阪急西宮ガーデンズ",
  },
  {
    slug: "utsukushiku-ikiro",
    title: "メジャー 1st シングル「美しく生きろ / 恋を知った世界」",
    eventSlug:
      "2024-01-27_メジャーデビューシングル「美しく生きろ／恋を知った世界」リリースイベント@ダイバーシティ東京",
    eventName:
      "メジャーデビューシングル「美しく生きろ / 恋を知った世界」リリースイベント@ダイバーシティ東京",
  },
  {
    slug: "anti-fan",
    title: "1st シングル「アンチファン」",
    eventSlug: "2022-10-29_アンチファン リリースイベント@カメイドクロック",
    eventName: "アンチファン リリースイベント@カメイドクロック",
  },
];

const renderSeries = (
  slug: string,
  getContext?: Awaited<ReturnType<typeof eventSeriesTestContext>>,
) => {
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

it.each(seriesPages)(
  "$title の開催回から詳細ページに進める",
  async ({ slug, title, eventSlug, eventName }) => {
    const getContext = await eventSeriesTestContext(
      slug,
      seriesPages.map((series) => series.eventSlug),
    );
    renderSeries(slug, getContext);

    await screen.findByRole("heading", { name: title, level: 1 });
    const link = screen.getByRole<HTMLAnchorElement>("link");
    expect(decodeURIComponent(link.pathname)).toBe(`/events/${eventSlug}`);
    expect(within(link).getByText(eventName)).toBeTruthy();
  },
);

it.each(["unregistered", "constructor"])("未登録のシリーズ %s は404になる", async (slug) => {
  renderSeries(slug);

  expect((await screen.findByRole("status")).textContent).toBe("404");
});
