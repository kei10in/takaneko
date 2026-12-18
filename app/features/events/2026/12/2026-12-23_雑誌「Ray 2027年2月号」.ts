import { EventMetaDescriptor } from "~/features/events/eventMeta.ts";
import { convertPublicationToEventMeta } from "~/features/events/publicationToEventMeta.ts";
import { Ray_2027年2月号 } from "~/features/publications/publications/Ray.ts";

export const meta: EventMetaDescriptor = convertPublicationToEventMeta(Ray_2027年2月号);

export const Content = () => {};

export default Content;
