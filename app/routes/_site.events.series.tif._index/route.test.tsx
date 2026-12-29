import { cleanup, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterContextProvider, RouterProvider } from "react-router";
import { afterEach, assert, expect, it, vi } from "vitest";
import { cloudflareContext } from "~/cloudflare-context.ts";
import { buildEventSeriesYears } from "~/features/event-indexes/buildEventSeriesYears.ts";
import { Events } from "~/features/events/events.ts";
import TifPage, { loader } from "./route.tsx";

afterEach(cleanup);

it("TIF の出演記録を新しい年から並べ、複数日の詳細に移動できる", async () => {
  const path = "/events/series/tif";
  const events = await Promise.all(
    [
      "2026-08-02_TOKYO IDOL FESTIVAL 2026",
      "2022-08-07_TOKYO IDOL FESTIVAL 2022",
      "2026-07-31_TOKYO IDOL FESTIVAL 2026",
      "2023-08-01_TIF2023 “超”決起集会",
      "2026-08-01_TOKYO IDOL FESTIVAL 2026",
    ].map(async (slug) => {
      const event = await Events.importEventModuleBySlug(slug);
      assert(event, `イベントが見つかりません (${slug})`);
      return event;
    }),
  );

  const getContext = () => {
    const context = new RouterContextProvider();
    context.set(cloudflareContext, {
      env: {
        ASSETS: {
          fetch: async (url) =>
            url === "http://localhost/data/events/series/tif.json"
              ? Response.json(buildEventSeriesYears(events, "TIF"))
              : new Response(null, { status: 404 }),
          connect: vi.fn<Fetcher["connect"]>(),
        },
      },
      ctx: {
        waitUntil: vi.fn<ExecutionContext["waitUntil"]>(),
        passThroughOnException: vi.fn<ExecutionContext["passThroughOnException"]>(),
        props: {},
        mapVirtualHost: vi.fn<ExecutionContext["mapVirtualHost"]>(),
        get tracing(): ExecutionContext["tracing"] {
          throw new Error("Tracing is unavailable outside the Worker runtime");
        },
        abort: vi.fn<ExecutionContext["abort"]>(),
      },
    });
    return context;
  };

  const router = createMemoryRouter(
    [{ path, Component: TifPage, loader, HydrateFallback: () => null }],
    { initialEntries: [path], getContext },
  );
  render(<RouterProvider router={router} />);

  await screen.findByRole("heading", { name: "TOKYO IDOL FESTIVAL (TIF)", level: 1 });
  const years = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
  expect(years).toEqual(["2026年", "2022年"]);

  const latestEdition = screen.getByRole("region", { name: "2026年" });
  const links = within(latestEdition).getAllByRole("link");
  expect(links.map((link) => link.querySelector("time")?.dateTime)).toEqual([
    "2026-07-31",
    "2026-08-01",
    "2026-08-02",
  ]);
  expect(links[1].getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2026-08-01_TOKYO IDOL FESTIVAL 2026")}`,
  );
});
