import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import { EventSeriesPage } from "./EventSeriesPage.tsx";

afterEach(cleanup);

it("パンくずリストにライブ・イベントまとめと現在のシリーズが順に表示される", () => {
  render(
    <MemoryRouter initialEntries={["/events/series/example?ref=list#year-2026"]}>
      <EventSeriesPage title="テストシリーズ" years={[]} />
    </MemoryRouter>,
  );

  const breadcrumb = within(screen.getByRole("navigation", { name: "パンくずリスト" }));
  const indexLink = breadcrumb.getByRole("link", { name: "ライブ・イベントまとめ (β)" });
  const seriesLink = breadcrumb.getByRole("link", { name: "テストシリーズ" });
  expect(breadcrumb.getAllByRole("link")).toEqual([indexLink, seriesLink]);
  expect(indexLink.getAttribute("href")).toBe("/events/series");
  expect(seriesLink.getAttribute("href")).toBe("/events/series/example");
});
