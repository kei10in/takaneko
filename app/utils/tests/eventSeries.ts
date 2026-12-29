import { RouterContextProvider } from "react-router";
import { assert, vi } from "vitest";
import { cloudflareContext } from "~/cloudflare-context.ts";
import { buildEventSeriesYears } from "~/features/event-indexes/buildEventSeriesYears.ts";
import { Events } from "~/features/events/events.ts";
import { eventSeries } from "~/features/events/series/eventSeries.ts";

export const eventSeriesTestContext = async (
  seriesSlug: keyof typeof eventSeries,
  eventSlugs: string[],
) => {
  const events = await Promise.all(
    eventSlugs.map(async (slug) => {
      const event = await Events.importEventModuleBySlug(slug);
      assert(event, `イベントが見つかりません (${slug})`);
      return event;
    }),
  );

  return () => {
    const context = new RouterContextProvider();
    context.set(cloudflareContext, {
      env: {
        ASSETS: {
          fetch: async (url) =>
            url === `http://localhost/data/events/series/${seriesSlug}.json`
              ? Response.json(buildEventSeriesYears(events, eventSeries[seriesSlug].keyword))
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
