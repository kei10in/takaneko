import { cleanup, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import BouquetOf9FlowersPage, {
  loader as bouquetOf9FlowersLoader,
} from "~/routes/_site.events.series.bouquet-of-9-flowers._index/route.tsx";
import FirstTripPage, {
  loader as firstTripLoader,
} from "~/routes/_site.events.series.first-trip._index/route.tsx";
import MabatakiSaeWasureruPage, {
  loader as mabatakiSaeWasureruLoader,
} from "~/routes/_site.events.series.mabataki-sae-wasureru._index/route.tsx";
import SpringRidePage, {
  loader as springRideLoader,
} from "~/routes/_site.events.series.spring-ride._index/route.tsx";
import WatashiIroNiSomarePage, {
  loader as watashiIroNiSomareLoader,
} from "~/routes/_site.events.series.watashi-iro-ni-somare._index/route.tsx";
import { eventSeriesTestContext } from "~/utils/tests/eventSeries.ts";

afterEach(cleanup);

const pages = [
  {
    slug: "bouquet-of-9-flowers",
    title: "Live Tour - Bouquet of 9 Flowers -",
    eventSlug: "2026-05-06_Live Tour - Bouquet of 9 Flowers - FINAL",
    Component: BouquetOf9FlowersPage,
    loader: bouquetOf9FlowersLoader,
  },
  {
    slug: "spring-ride",
    title: "Spring Ride",
    eventSlug: "2025-06-20_「LIVE AROUND 2025 – Spring Ride – in Guangzhou」",
    Component: SpringRidePage,
    loader: springRideLoader,
  },
  {
    slug: "mabataki-sae-wasureru",
    title: "2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」",
    eventSlug: "2024-11-08_2周年記念 Zepp TOUR 2024 「瞬きさえ忘れる。」後夜祭",
    Component: MabatakiSaeWasureruPage,
    loader: mabatakiSaeWasureruLoader,
  },
  {
    slug: "watashi-iro-ni-somare",
    title: "全国ツアー2024 “わたし色に染まれ”",
    eventSlug: "2024-07-13_全国ツアー2024 “わたし色に染まれ” TOUR FINAL",
    Component: WatashiIroNiSomarePage,
    loader: watashiIroNiSomareLoader,
  },
  {
    slug: "first-trip",
    title: "全国お招きツアー2023 〜First trip〜",
    eventSlug: "2023-06-23_全国お招きツアー2023 〜First trip〜 TOUR FINAL@Zepp Shinjuku",
    Component: FirstTripPage,
    loader: firstTripLoader,
  },
];

it.each(pages)(
  "$title の開催回をまとめて詳細ページへリンクする",
  async ({ slug, title, eventSlug, Component, loader }) => {
    const path = `/events/series/${slug}`;
    const getContext = await eventSeriesTestContext(
      slug,
      pages.map((page) => page.eventSlug),
    );
    const router = createMemoryRouter([{ path, Component, loader, HydrateFallback: () => null }], {
      initialEntries: [path],
      getContext,
    });
    render(<RouterProvider router={router} />);

    await screen.findByRole("heading", { name: title, level: 1 });
    const links = screen.getAllByRole("link");
    expect(links.map((link) => decodeURIComponent(link.getAttribute("href") ?? ""))).toEqual([
      `/events/${eventSlug}`,
    ]);
  },
);
