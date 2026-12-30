import type { MetaDescriptor } from "react-router";
import { OgpSiteName } from "~/constants.ts";
import { canonicalUrl } from "~/metadata/canonicalUrl.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";

export const eventSeriesPageMeta = (
  { pageTitle, pageDescription }: { pageTitle: string; pageDescription: string },
  pathname: string,
): MetaDescriptor[] => {
  const title = formatTitle(pageTitle);
  const canonical = canonicalUrl(pathname);
  const image = canonicalUrl("/takanekono-card.png");

  return [
    { title },
    { name: "description", content: pageDescription },
    { tagName: "link", rel: "canonical", href: canonical },
    { property: "og:site_name", content: OgpSiteName },
    { property: "og:title", content: title },
    { property: "og:description", content: pageDescription },
    { property: "og:url", content: canonical },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "ja_JP" },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:site", content: "@takanekofan" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: pageDescription },
    { name: "twitter:image", content: image },
  ];
};
