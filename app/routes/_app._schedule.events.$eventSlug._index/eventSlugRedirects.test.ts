import { expect, it } from "vitest";
import { Events } from "~/features/events/events.ts";
import { eventSlugRedirects } from "./eventSlugRedirects.ts";

const oldSlugs = eventSlugRedirects.map(([oldSlug]) => oldSlug);

it("転送定義の旧 slug は文字列の昇順に並ぶ", () => {
  oldSlugs.forEach((oldSlug, index) => {
    const nextOldSlug = oldSlugs.at(index + 1);
    if (nextOldSlug != undefined) {
      expect(
        oldSlug <= nextOldSlug,
        `「${oldSlug}」の後に「${nextOldSlug}」が登録されています`,
      ).toBe(true);
    }
  });
});

it("転送定義の旧 slug に重複がない", () => {
  expect(new Set(oldSlugs).size).toBe(oldSlugs.length);
});

it.each(eventSlugRedirects)("「%s」の転送先「%s」が存在する", (_oldSlug, currentSlug) => {
  expect(Events.selectEventModuleBySlug(currentSlug)).toBeDefined();
});
