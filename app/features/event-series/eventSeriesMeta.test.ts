import { assert, expect, it } from "vitest";
import { meta } from "~/routes/_site.events.series.$seriesSlug._index/route.tsx";

const path = "/events/series/example";
const args = {
  params: { seriesSlug: "example" },
  matches: [],
  location: { pathname: `${path}/`, search: "?ref=test", hash: "", state: null, key: "default" },
  loaderData: {
    title: "見出しのサンプル",
    keyword: "キーワードのサンプル",
    pageTitle: "検索用タイトルのサンプル",
    pageDescription: "紹介文のサンプル",
    entries: [],
  },
} satisfies Parameters<typeof meta>[0];

it("シリーズの検索用タイトルと紹介文を検索・共有タグに渡す", () => {
  const { pageTitle, pageDescription } = args.loaderData;
  const title = expect.stringContaining(pageTitle);

  expect(meta(args)).toEqual(
    expect.arrayContaining([
      { title },
      { name: "description", content: pageDescription },
      { property: "og:title", content: title },
      { property: "og:description", content: pageDescription },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: pageDescription },
    ]),
  );
});

it("正規 URL と共有 URL に末尾スラッシュやクエリを含めない", () => {
  const tags = meta(args);
  const canonical = tags?.find(
    (tag) => "tagName" in tag && tag.tagName === "link" && tag.rel === "canonical",
  );
  assert(canonical != undefined && "href" in canonical && typeof canonical.href === "string");
  const url = new URL(canonical.href);

  expect(url.pathname).toBe(path);
  expect(url.search).toBe("");
  expect(tags).toContainEqual({ property: "og:url", content: canonical.href });
});

it("シリーズのデータがない場合は公開ページ用のメタタグを返さない", () => {
  expect(meta({ ...args, loaderData: undefined })).toEqual([]);
});
