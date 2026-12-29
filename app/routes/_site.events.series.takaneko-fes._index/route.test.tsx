import { cleanup, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import { eventSeriesTestContext } from "~/utils/tests/eventSeries.ts";
import TakanekoFesPage, { loader } from "./route.tsx";

afterEach(cleanup);

it("たかねこフェスの公演を掲載し、関連する撮影会は含めない", async () => {
  const path = "/events/series/takaneko-fes";
  const tourSlug = "2025-04-19_たかねこフェス vol.4 出張編 兵庫公演";
  const getContext = await eventSeriesTestContext("takaneko-fes", [
    "2027-02-14_たかねこフェス vol.7 〜バレンタインパーティー2027〜",
    tourSlug,
    "2025-04-20_たかねこフェス vol.4 開催記念 個別撮影会@兵庫",
  ]);

  const router = createMemoryRouter(
    [{ path, Component: TakanekoFesPage, loader, HydrateFallback: () => null }],
    { initialEntries: [path], getContext },
  );
  render(<RouterProvider router={router} />);

  await screen.findByRole("heading", { name: "たかねこフェス", level: 1 });
  expect(screen.getByRole("link", { name: /兵庫公演/u }).getAttribute("href")).toBe(
    `/events/${encodeURIComponent(tourSlug)}`,
  );
  expect(screen.getByRole("link", { name: /バレンタインパーティー2027/u })).toBeTruthy();
  expect(screen.queryByRole("link", { name: /撮影会/u })).toBeNull();
});
