import { RouterContextProvider } from "react-router";
import { assert, vi } from "vitest";
import { cloudflareContext } from "~/cloudflare-context.ts";
import { buildEventSeriesEntries } from "~/features/event-indexes/buildEventSeriesEntries.ts";
import { allEventSeries, type EventSeriesEntry } from "~/features/event-series/eventSeries.ts";
import { Events } from "~/features/events/events.ts";

export const eventSeriesTestContext = async (seriesSlug: string, eventSlugs: string[]) => {
  const series = allEventSeries.find(({ slug }) => slug === seriesSlug);
  assert(series, `イベントシリーズが見つかりません (${seriesSlug})`);

  const events = await Promise.all(
    eventSlugs.map(async (slug) => {
      const event = await Events.importEventModuleBySlug(slug);
      assert(event, `イベントが見つかりません (${slug})`);
      return event;
    }),
  );
  return eventSeriesAssetContext(seriesSlug, buildEventSeriesEntries(events, series));
};

export const eventSeriesAssetContext = (seriesSlug: string, entries: EventSeriesEntry[]) => {
  return () => {
    const context = new RouterContextProvider();
    context.set(cloudflareContext, {
      env: {
        ASSETS: {
          fetch: async (url) =>
            url === `http://localhost/data/events/series/${seriesSlug}.json`
              ? Response.json(entries)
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
