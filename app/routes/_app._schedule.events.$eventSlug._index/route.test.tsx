import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, assert, expect, it } from "vitest";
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
