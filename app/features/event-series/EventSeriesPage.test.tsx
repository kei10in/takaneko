import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import { EventSeriesPage } from "./EventSeriesPage.tsx";

afterEach(cleanup);

it("パンくずリストにライブ・イベントまとめと現在のシリーズのキーワードを表示する", () => {
  render(
    <MemoryRouter initialEntries={["/events/series/example?ref=list#year-2026"]}>
      <EventSeriesPage title="テストシリーズ" keyword="シリーズのキーワード" years={[]} />
    </MemoryRouter>,
  );

  const breadcrumb = within(screen.getByRole("navigation", { name: "パンくずリスト" }));
  const indexLink = breadcrumb.getByRole("link", { name: "ライブ・イベントまとめ (β)" });
  const seriesLink = breadcrumb.getByRole("link", { name: "シリーズのキーワード" });
  expect(breadcrumb.getAllByRole("link")).toEqual([indexLink, seriesLink]);
  expect(indexLink.getAttribute("href")).toBe("/events/series");
  expect(seriesLink.getAttribute("href")).toBe("/events/series/example");
  expect(screen.getByRole("heading", { level: 1, name: "テストシリーズ" })).toBeDefined();
});
