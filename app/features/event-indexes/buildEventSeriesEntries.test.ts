import { expect, it } from "vitest";
import { importEventModules } from "~/features/events/eventModule.ts";
import { buildEventSeriesEntries } from "./buildEventSeriesEntries.ts";

it("シリーズの種類を問わずイベントの開催詳細を索引に含める", async () => {
  const keyword = "テストシリーズ";
  const slug = "2026-08-01_青空ホール";
  const events = await importEventModules([
    {
      filename: `${slug}.ts`,
      module: async () => ({
        meta: {
          summary: "テストイベント",
          keywords: [keyword],
          category: "RELEASE_EVENT",
          liveType: "RELEASE_EVENT",
          date: "2026-08-01",
          region: "千葉",
          location: "青空ホール",
          images: [{ path: "/images/flyer.jpg", ref: "テスト画像" }],
          status: "RESCHEDULED",
          makeupFrom: [{ slug: "2026-07-25_青空ホール" }],
          meetAndGreetTypes: ["握手会"],
          acts: [{ start: "13:00" }],
        },
        content: "",
      }),
    },
  ]);
  const entry = {
    slug,
    title: "【延期】 テストイベント",
    status: "RESCHEDULED",
    category: "RELEASE_EVENT",
    liveType: "RELEASE_EVENT",
    date: "2026-08-01",
    start: undefined,
    region: "千葉",
    location: "青空ホール",
    imagePath: "/images/flyer.jpg",
    isMakeup: true,
    meetAndGreetTypes: ["握手会"],
  };

  expect(buildEventSeriesEntries(events, { slug: "anti-fan", keyword })).toStrictEqual([entry]);
  expect(buildEventSeriesEntries(events, { slug: "tif", keyword })).toStrictEqual([entry]);
});
