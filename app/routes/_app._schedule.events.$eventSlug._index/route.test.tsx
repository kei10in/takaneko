import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, assert, expect, it, vi } from "vitest";
import type { EventMeta } from "~/features/events/eventMeta.ts";
import { Events } from "~/features/events/events.ts";
import { makeEventMetaForTest } from "~/features/events/testUtils.ts";
import EventPage, { loader } from "./route.tsx";

vi.mock(import("~/features/event-series/eventSeries.ts"), () => ({
  allEventSeries: [
    {
      slug: "test-festival",
      title: "テストフェス",
      keyword: "フェスのキーワード",
      pageTitle: "テストフェスの出演履歴",
      pageDescription: "テストフェスの出演履歴です。",
    },
    {
      slug: "test-tour",
      title: "テストツアー",
      keyword: "ツアーのキーワード",
      pageTitle: "テストツアーの公演一覧",
      pageDescription: "テストツアーの公演一覧です。",
    },
  ],
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderEventPage = (eventPath: string) => {
  const router = createMemoryRouter(
    [
      {
        path: "/events/:eventSlug",
        Component: EventPage,
        loader,
        HydrateFallback: () => null,
      },
    ],
    { initialEntries: [eventPath] },
  );
  render(<RouterProvider router={router} />);
  return router;
};

const renderTestEventPage = (meta: Partial<EventMeta>) => {
  const slug = "2025-08-01_test-event";
  vi.spyOn(Events, "importEventModuleBySlug").mockResolvedValue({
    slug,
    filename: `./2025/08/${slug}.ts`,
    meta: makeEventMetaForTest(meta),
    Content: () => null,
  });
  vi.spyOn(Events, "importAdjacentEvents").mockResolvedValue({
    previous: undefined,
    next: undefined,
  });

  renderEventPage(`/events/${slug}`);
};

it("カレンダー登録の下に掲載先のライブ・イベントまとめへのリンクを表示する", async () => {
  renderTestEventPage({ keywords: ["フェスのキーワード", "ツアーのキーワード"] });

  const series = await screen.findByRole("region", { name: "関連イベント" });
  const links = within(series).getAllByRole("link");
  expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
    ["#フェスのキーワード", "/events/series/test-festival"],
    ["#ツアーのキーワード", "/events/series/test-tour"],
  ]);

  const calendar = screen.getByRole("link", { name: "カレンダーに登録" });
  const navigation = screen.getByRole("navigation", { name: "イベントの移動" });
  expect(calendar.compareDocumentPosition(series)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(series.compareDocumentPosition(navigation)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

it("掲載先のライブ・イベントまとめがない場合はブロックを表示しない", async () => {
  renderTestEventPage({ keywords: ["フェスのキーワードを含む別のキーワード"] });

  await screen.findByRole("link", { name: "カレンダーに登録" });
  expect(screen.queryByRole("region", { name: "関連イベント" })).toBeNull();
});

it.each(["Web", "配信"])("地域が %s のイベントでは会場名をテキストで表示する", async (region) => {
  renderTestEventPage({ region, location: "オンライン" });

  expect(await screen.findByText("オンライン")).toBeTruthy();
  expect(screen.queryByRole("link", { name: "オンライン" })).toBeNull();
});

it.each(["東京都", undefined])("地域が %s のイベントでは会場名から地図を開ける", async (region) => {
  renderTestEventPage({ region, location: "テスト会場" });

  const link = await screen.findByRole("link", { name: "テスト会場" });
  expect(link.getAttribute("href")).toBe(
    "https://www.google.com/maps/search/?api=1&query=%E3%83%86%E3%82%B9%E3%83%88%E4%BC%9A%E5%A0%B4",
  );
});

it("会場が空欄のイベントでは地図へのリンクを表示しない", async () => {
  renderTestEventPage({ region: "東京都", location: "" });

  await screen.findByRole("heading", { level: 1 });
  expect(
    screen
      .getAllByRole("link")
      .some((link) => link.getAttribute("href")?.includes("google.com/maps")),
  ).toBe(false);
});

it("カレンダーに登録するときはイベントの ICS をダウンロード指定なしで開く", async () => {
  const slug = "2025-07-10_ZIP-FM「Neue Musik」";
  const eventPath = `/events/${encodeURIComponent(slug)}`;
  const router = renderEventPage(eventPath);

  await screen.findByRole("heading", { level: 1 });
  const icsPath = `/ics/${encodeURIComponent(slug)}.ics`;
  const icsLink = screen.getAllByRole("link").find((link) => link.getAttribute("href") === icsPath);

  assert(icsLink, `ICS へのリンクが見つかりません (${icsPath})`);
  expect(icsLink.hasAttribute("download")).toBe(false);

  let opensDocument = false;
  document.addEventListener(
    "click",
    (event) => {
      opensDocument = !event.defaultPrevented;
      // テストで実際にドキュメント遷移が発生するのを防ぐ。
      event.preventDefault();
    },
    { once: true },
  );
  fireEvent.click(icsLink);

  expect(opensDocument).toBe(true);
  expect(router.state.location.pathname).toBe(eventPath);
});

it("前後のイベントに移動でき、表示中のイベントの日付へカレンダーで戻れる", async () => {
  const router = renderEventPage(
    `/events/${encodeURIComponent("2025-07-10_ZIP-FM「Neue Musik」")}`,
  );

  const navigation = await screen.findByRole("navigation");
  const links = within(navigation).getAllByRole("link");
  const previous = links.find((link) => link.getAttribute("rel") === "prev");
  const next = links.find((link) => link.getAttribute("rel") === "next");
  const nextPath = `/events/${encodeURIComponent("2025-07-10_CBCラジオ「推シマシ」")}`;

  expect(decodeURIComponent(previous?.getAttribute("href") ?? "")).toBe(
    "/events/2025-07-10_FM FUKUOKA「Hyper Night Program GOW!!」",
  );
  expect(links.map((link) => link.getAttribute("href"))).toContain("/calendar/2025/07#2025-07-10");

  assert(next, "次のイベントへのリンクが見つかりません");
  expect(next.getAttribute("href")).toBe(nextPath);
  fireEvent.click(next);

  await waitFor(() => expect(router.state.location.pathname).toBe(nextPath));
});

it("前後のイベントのリンクにそれぞれの開催日を表示する", async () => {
  renderEventPage(`/events/${encodeURIComponent("2025-07-09_オンライン個別お話し会_受付")}`);

  const navigation = await screen.findByRole("navigation");
  const links = within(navigation).getAllByRole("link");
  const previous = links.find((link) => link.getAttribute("rel") === "prev");
  const next = links.find((link) => link.getAttribute("rel") === "next");
  const previousDate = previous?.querySelector("time");
  const nextDate = next?.querySelector("time");

  expect(previousDate?.dateTime).toBe("2025-07-08");
  expect(nextDate?.dateTime).toBe("2025-07-10");
  expect(previousDate?.textContent?.trim()).toBeTruthy();
  expect(nextDate?.textContent?.trim()).toBeTruthy();
});

it("最初のイベントでは次のイベントとカレンダーへのリンクを表示する", async () => {
  renderEventPage(`/events/${encodeURIComponent("2022-08-07_TOKYO IDOL FESTIVAL 2022")}`);

  const navigation = await screen.findByRole("navigation");
  const links = within(navigation).getAllByRole("link");
  const next = links.find((link) => link.getAttribute("rel") === "next");

  expect(links.some((link) => link.getAttribute("rel") === "prev")).toBe(false);
  expect(next?.getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2022-08-07_高嶺のなでしこ誕生日")}`,
  );
  expect(links.map((link) => link.getAttribute("href"))).toContain("/calendar/2022/08#2022-08-07");
});
