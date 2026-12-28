import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, expect, it } from "vitest";
import EventPage, { loader } from "./route.tsx";

afterEach(cleanup);

it("カレンダーに登録するときはイベントの ICS をダウンロード指定なしで開く", async () => {
  const slug = "2025-07-10_ZIP-FM「Neue Musik」";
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
