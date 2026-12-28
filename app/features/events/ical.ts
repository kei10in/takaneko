import { EventAttributes } from "ics";
import { DomainName } from "~/constants.ts";
import { NaiveDate } from "~/utils/datetime/NaiveDate.ts";
import { EventMeta } from "./eventMeta.ts";

export const convertEventMetaToEventAttributes = async (
  id: string,
  e: EventMeta,
): Promise<EventAttributes> => {
  const d = NaiveDate.parseUnsafe(e.date);
  const uid = await icsEventId(id);

  const ea: EventAttributes = {
    start: [d.year, d.month, d.day],
    end: [d.year, d.month, d.day],
    startInputType: "local",
    startOutputType: "local",
    endInputType: "local",
    endOutputType: "local",

    title: e.title ?? e.summary,
    location: e.location,
    url: e.link?.url,

    uid,
  };

  return ea;
};

const icsEventId = async (id: string): Promise<string> => {
  const [dateString, idBody] = id.split("_");
  const hash = (await sha1Hash(idBody)).slice(0, 8);

  return `${dateString}_${hash}@${DomainName}`;
};

const sha1Hash = async (s: string): Promise<string> => {
  const data = new TextEncoder().encode(s);

  const b = await crypto.subtle.digest("SHA-1", data);
  const hashArray = Array.from(new Uint8Array(b));
  const hashHex = hashArray.map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return hashHex;
};
