import { Act } from "~/features/events/act.ts";
import { EventModule } from "~/features/events/eventModule.ts";
import type { LiveType } from "~/features/events/EventType.ts";
import { parseSetlist } from "~/features/events/setlist.ts";
import { makeEventMetaForTest } from "~/features/events/testUtils.ts";

export const sourceEvent = (input: {
  slug: string;
  date: string;
  summary?: string | undefined;
  status?: "RESCHEDULED" | "CANCELED" | "WITHDRAWN" | undefined;
  liveType?: LiveType | undefined;
  keywords?: string[] | undefined;
  region?: string | undefined;
  location?: string | undefined;
  acts: Act[];
}): EventModule => {
  const summary = input.summary ?? input.slug;
  const meta = makeEventMetaForTest({
    status: input.status,
    category: "LIVE",
    liveType: input.liveType,
    date: input.date,
    summary,
    title: summary,
    keywords: input.keywords,
    region: input.region,
    location: input.location,
    acts: input.acts,
  });

  return {
    slug: input.slug,
    filename: `${input.slug}.ts`,
    meta,
    Content: () => null,
  };
};

export const makeAct = (
  setlist: string[],
  options?: {
    title?: string | undefined;
  },
): Act => {
  return {
    title: options?.title,
    types: ["LIVE"],
    absent: [],
    setlist: parseSetlist(setlist),
    links: [],
  };
};
