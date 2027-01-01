import type { LoaderFunctionArgs } from "react-router";
import { cloudflareContext } from "~/cloudflare-context.ts";
import type { EventSeriesEntry } from "./eventSeries.ts";

export const loadEventSeriesEntries = async (
  slug: string,
  { request, context }: Pick<LoaderFunctionArgs, "request" | "context">,
): Promise<EventSeriesEntry[]> => {
  const url = new URL(`/data/events/series/${slug}.json`, request.url).toString();
  const response = await context.get(cloudflareContext).env.ASSETS.fetch(url);
  if (!response.ok) {
    throw new Response("Event series index is not available.", { status: 500 });
  }
  return await response.json<EventSeriesEntry[]>();
};
