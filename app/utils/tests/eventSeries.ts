import { RouterContextProvider } from "react-router";
import { assert, vi } from "vitest";
import { cloudflareContext } from "~/cloudflare-context.ts";
import { buildEventSeriesYears } from "~/features/event-indexes/buildEventSeriesYears.ts";
import { Events } from "~/features/events/events.ts";
import { eventSeries, eventTours } from "~/features/events/series/eventSeries.ts";

export const eventSeriesTestContext = async (seriesSlug: string, eventSlugs: string[]) => {
  const series = [...eventSeries, ...eventTours].find(({ slug }) => slug === seriesSlug);
  assert(series, `イベントシリーズが見つかりません (${seriesSlug})`);

  const events = await Promise.all(
    eventSlugs.map(async (slug) => {
      const event = await Events.importEventModuleBySlug(slug);
      assert(event, `イベントが見つかりません (${slug})`);
      return event;
    }),
  );
  const years = buildEventSeriesYears(events, series.keyword);

  return () => {
    const context = new RouterContextProvider();
    context.set(cloudflareContext, {
      env: {
        ASSETS: {
          fetch: async (url) =>
            url === `http://localhost/data/events/series/${seriesSlug}.json`
              ? Response.json(years)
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
};
