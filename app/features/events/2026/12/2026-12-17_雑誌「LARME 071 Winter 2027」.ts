import { EventMetaDescriptor } from "~/features/events/eventMeta.ts";
import { convertPublicationToEventMeta } from "~/features/events/publicationToEventMeta.ts";
import { LARME_071 } from "~/features/publications/publications/LARME.ts";

export const meta: EventMetaDescriptor = convertPublicationToEventMeta(LARME_071);

export const Content = () => {};

export default Content;
