import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import EventPage, { loader } from "./route.tsx";

afterEach(cleanup);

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

it("カレンダーに登録するときはイベントの ICS をダウンロード指定なしで開く", async () => {
  const slug = "2025-07-10_ZIP-FM「Neue Musik」";
  const eventPath = `/events/${encodeURIComponent(slug)}`;
  const router = renderEventPage(eventPath);

  const link = await screen.findByRole("link", { name: "カレンダーに登録" });

  expect(link.getAttribute("href")).toBe(`/ics/${encodeURIComponent(slug)}.ics`);
  expect(link.hasAttribute("download")).toBe(false);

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
  fireEvent.click(link);

  expect(opensDocument).toBe(true);
  expect(router.state.location.pathname).toBe(eventPath);
});

it("前後のイベントに移動でき、表示中のイベントの日付へカレンダーで戻れる", async () => {
  renderEventPage(`/events/${encodeURIComponent("2025-07-10_ZIP-FM「Neue Musik」")}`);

  const navigation = await screen.findByRole("navigation", { name: "イベントの移動" });
  const links = within(navigation);
  const previous = links.getByRole("link", { name: /前のイベント.*FM FUKUOKA/u });
  const next = links.getByRole("link", { name: /次のイベント.*CBCラジオ「推シマシ」/u });
  const calendar = links.getByRole("link", { name: "カレンダーに戻る" });

  expect(decodeURIComponent(previous.getAttribute("href") ?? "")).toBe(
    "/events/2025-07-10_FM FUKUOKA「Hyper Night Program GOW!!」",
  );
  expect(next.getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2025-07-10_CBCラジオ「推シマシ」")}`,
  );
  expect(calendar.getAttribute("href")).toBe("/calendar/2025/07#2025-07-10");

  fireEvent.click(next);

  expect(
    await screen.findByRole("heading", { level: 1, name: "CBCラジオ「推シマシ」" }),
  ).toBeTruthy();
});

it("前後のイベントのリンクにそれぞれの開催日を表示する", async () => {
  renderEventPage(`/events/${encodeURIComponent("2025-07-09_オンライン個別お話し会_受付")}`);

  const navigation = await screen.findByRole("navigation", { name: "イベントの移動" });
  const links = within(navigation);
  const previous = links.getByRole("link", { name: /前のイベント/u });
  const next = links.getByRole("link", { name: /次のイベント/u });

  expect(within(previous).getByText("2025年07月08日 (火)")).toBeTruthy();
  expect(within(next).getByText("2025年07月10日 (木)")).toBeTruthy();
});

it("最初のイベントでは次のイベントとカレンダーへのリンクを表示する", async () => {
  renderEventPage(`/events/${encodeURIComponent("2022-08-07_TOKYO IDOL FESTIVAL 2022")}`);

  const navigation = await screen.findByRole("navigation", { name: "イベントの移動" });
  const links = within(navigation);

  expect(links.queryByRole("link", { name: /前のイベント/u })).toBeNull();
  expect(links.getByRole("link", { name: /次のイベント.*高嶺のなでしこ誕生日/u })).toBeTruthy();
  expect(links.getByRole("link", { name: "カレンダーに戻る" })).toBeTruthy();
});
