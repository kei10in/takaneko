import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { EventMetaDescriptor } from "~/features/events/eventMeta.ts";
import EventPage, { loader } from "./route.tsx";

function eventModule(meta: EventMetaDescriptor) {
  return async () => ({ meta, content: "" });
}

vi.mock(import("~/features/events/events.ts"), async () => {
  const { EventRepository } = await import("~/features/events/EventRepository.ts");
  return {
    Events: new EventRepository({
      "./2025/07/2025-07-10_ZIP-FM「Neue Musik」.ts": eventModule({
        summary: "ZIP-FM「Neue Musik」",
        category: "RADIO",
        date: "2025-07-10",
        start: "20:40",
      }),
      "./2025/07/2025-07-10_早い番組.ts": eventModule({
        summary: "早い番組",
        category: "RADIO",
        date: "2025-07-10",
        start: "10:00",
      }),
      "./2025/08/2025-08-18_特別番組 #1?.ts": eventModule({
        summary: "特別番組 #1?",
        category: "RADIO",
        date: "2025-08-18",
      }),
    }),
  };
});

afterEach(cleanup);

const renderEvent = (slug: string) => {
  const eventPath = `/events/${encodeURIComponent(slug)}`;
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
  const router = renderEvent(slug);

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
  expect(router.state.location.pathname).toBe(`/events/${encodeURIComponent(slug)}`);
});

it("前後のイベントへのリンクは開催順に並び、カレンダーの開催日へ戻れる", async () => {
  renderEvent("2025-07-10_ZIP-FM「Neue Musik」");

  const previous = await screen.findByRole("link", { name: "前のイベント" });
  const next = screen.getByRole("link", { name: "次のイベント" });
  const calendar = screen.getByRole("link", { name: "カレンダーに戻る" });
  expect(previous.getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2025-07-10_早い番組")}`,
  );
  expect(next.getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2025-08-18_特別番組 #1?")}`,
  );
  expect(calendar.getAttribute("href")).toBe("/calendar/2025/07#2025-07-10");

  fireEvent.click(next);
  await screen.findByRole("heading", { name: "特別番組 #1?" });
  expect(screen.getByRole("link", { name: "前のイベント" }).getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2025-07-10_ZIP-FM「Neue Musik」")}`,
  );
  expect(screen.queryByRole("link", { name: "次のイベント" })).toBeNull();
});

it("最初のイベントでは次のイベントへのリンクを表示する", async () => {
  renderEvent("2025-07-10_早い番組");

  const next = await screen.findByRole("link", { name: "次のイベント" });
  expect(next.getAttribute("href")).toBe(
    `/events/${encodeURIComponent("2025-07-10_ZIP-FM「Neue Musik」")}`,
  );
  expect(screen.queryByRole("link", { name: "前のイベント" })).toBeNull();
});
