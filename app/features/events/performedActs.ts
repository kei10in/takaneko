import type { Act } from "./act.ts";
import type { EventMeta } from "./eventMeta.ts";

export const wasEventHeldBefore = (event: EventMeta, today: string): boolean =>
  // 当日はまだ出演していない可能性があるため、前日までを対象にする。
  event.status == undefined && event.date < today;

const getPerformedActs = (event: EventMeta, today: string): Act[] =>
  wasEventHeldBefore(event, today) ? event.acts.filter((act) => act.status == undefined) : [];

export const getPerformedLiveActs = (event: EventMeta, today: string): Act[] =>
  getPerformedActs(event, today).filter((act) => act.types.includes("LIVE"));
