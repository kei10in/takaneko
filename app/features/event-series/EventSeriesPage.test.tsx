import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import { EventSeriesPage } from "./EventSeriesPage.tsx";

afterEach(cleanup);

it("パンくずリストで長いシリーズ名もリンクの名前として全文を保持する", () => {
  const keyword = "春の全国ツアーと各地の特別公演を振り返るライブイベントシリーズ";

  render(
    <MemoryRouter initialEntries={["/events/series/example?ref=list#year-2026"]}>
      <EventSeriesPage title="テストシリーズ" keyword={keyword} entries={[]} />
    </MemoryRouter>,
  );

  const breadcrumb = within(screen.getByRole("navigation", { name: "パンくずリスト" }));
  const indexLink = breadcrumb.getByRole("link", { name: "ライブ・イベントまとめ (β)" });
  const seriesLink = breadcrumb.getByRole("link", { name: keyword });
  expect(breadcrumb.getAllByRole("link")).toEqual([indexLink, seriesLink]);
  expect(indexLink.getAttribute("href")).toBe("/events/series");
  expect(seriesLink.getAttribute("href")).toBe("/events/series/example");
  expect(screen.getByRole("heading", { level: 1, name: "テストシリーズ" })).toBeDefined();
});
