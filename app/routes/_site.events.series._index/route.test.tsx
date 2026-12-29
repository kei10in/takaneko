import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import EventSeriesIndex from "./route.tsx";

afterEach(cleanup);

it("4つのイベントシリーズへのリンクを表示する", () => {
  render(
    <MemoryRouter initialEntries={["/events/series"]}>
      <EventSeriesIndex />
    </MemoryRouter>,
  );

  expect(screen.getByRole("heading", { name: "ライブ・イベント出演 (β)", level: 1 })).toBeTruthy();
  const links = screen.getAllByRole("link");
  expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
    ["TIF", "/events/series/tif"],
    ["たかねこフェス", "/events/series/takaneko-fes"],
    ["@JAM EXPO", "/events/series/jam-expo"],
    ["超NATSUZOME", "/events/series/cho-natsuzome"],
  ]);
});
