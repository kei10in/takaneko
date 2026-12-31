import { createStaticHandler } from "react-router";
import { assert, expect, it, vi } from "vitest";
import { loader } from "./route.tsx";

vi.mock(import("./eventSlugRedirects.ts"), () => ({
  eventSlugRedirects: [
    ["2025-08-01_掲載中のイベント", "2025-08-01_新 イベント#2"],
    ["2025-08-01_旧 イベント", "2025-08-01_新 イベント#2"],
    ["2025-08-01_欠落した転送先へのリンク", "2025-08-01_存在しないイベント"],
  ] satisfies typeof import("./eventSlugRedirects.ts").eventSlugRedirects,
}));

vi.mock(import("~/features/events/events.ts"), async () => {
  const { EventRepository } = await import("~/features/events/EventRepository.ts");
  const { makeEventMetaForTest } = await import("~/features/events/testUtils.ts");
  const event = async () => ({ meta: makeEventMetaForTest({}), content: "詳細" });

  return {
    Events: new EventRepository({
      "./2025/08/2025-08-01_新 イベント#2.ts": event,
      "./2025/08/2025-08-01_掲載中のイベント.ts": event,
    }),
  };
});

const handler = createStaticHandler([{ id: "event", path: "/events/:eventSlug", loader }]);

it("旧イベント URL からクエリ文字列を保って現在の URL に恒久転送する", async () => {
  const oldPath = `/events/${encodeURIComponent("2025-08-01_旧 イベント")}?from=calendar`;
  const result = await handler.query(new Request(`https://example.test${oldPath}`));

  assert(result instanceof Response);
  expect(result.status).toBe(301);
  expect(result.headers.get("Location")).toBe(
    `/events/${encodeURIComponent("2025-08-01_新 イベント#2")}?from=calendar`,
  );
});

it("現在も掲載中のイベントは転送の定義があっても表示する", async () => {
  const slug = "2025-08-01_掲載中のイベント";
  const result = await handler.query(
    new Request(`https://example.test/events/${encodeURIComponent(slug)}`),
  );

  assert(!(result instanceof Response));
  expect(result.statusCode).toBe(200);
  expect(result.loaderData.event).toMatchObject({ slug });
});

it.each(["2025-08-01_未登録の旧イベント", "2025-08-01_欠落した転送先へのリンク"])(
  "現在のイベントにたどり着けない %s は 404 になる",
  async (slug) => {
    const result = await handler.query(
      new Request(`https://example.test/events/${encodeURIComponent(slug)}`),
    );

    assert(!(result instanceof Response));
    expect(result.statusCode).toBe(404);
  },
);
