import { cleanup, render, screen } from "@testing-library/react";
import {
  createMemoryRouter,
  isRouteErrorResponse,
  RouterProvider,
  useRouteError,
} from "react-router";
import { afterEach, expect, it } from "vitest";
import type { eventSeries } from "~/features/events/series/eventSeries.ts";
import { eventSeriesTestContext } from "~/utils/tests/eventSeries.ts";
import SeriesPage, { loader } from "./route.tsx";

afterEach(cleanup);

const seriesPages: { slug: keyof typeof eventSeries; title: string; eventSlug: string }[] = [
  { slug: "jam-expo", title: "@JAM EXPO", eventSlug: "2026-08-29_@JAM EXPO 2026" },
  { slug: "cho-natsuzome", title: "超NATSUZOME", eventSlug: "2026-07-05_超NATSUZOME 2026 Day2" },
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
  async ({ slug, title, eventSlug }) => {
    const getContext = await eventSeriesTestContext(
      slug,
      seriesPages.map((series) => series.eventSlug),
    );
    renderSeries(slug, getContext);

    await screen.findByRole("heading", { name: title, level: 1 });
    const links = screen.getAllByRole("link");
    expect(links.map((link) => decodeURIComponent(link.getAttribute("href") ?? ""))).toEqual([
      `/events/${eventSlug}`,
    ]);
  },
);

it.each(["unregistered", "constructor"])("未登録のシリーズ %s は404になる", async (slug) => {
  renderSeries(slug);

  expect((await screen.findByRole("status")).textContent).toBe("404");
});
