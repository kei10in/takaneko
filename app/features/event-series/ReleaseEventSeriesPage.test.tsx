import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, it } from "vitest";
import { ReleaseEventSeriesPage } from "./ReleaseEventSeriesPage.tsx";

afterEach(cleanup);

it("開催の月日と曜日を先に、その後に年を詳細リンクに表示する", () => {
  render(
    <MemoryRouter initialEntries={["/events/series/example"]}>
      <ReleaseEventSeriesPage
        title="テストシリーズ"
        keyword="テストシリーズ"
        entries={[
          {
            slug: "example-event",
            title: "テスト公演",
            category: "LIVE",
            date: "2026-12-31",
            location: "テスト会場",
          },
        ]}
      />
    </MemoryRouter>,
  );

  const list = within(screen.getByRole("list"));
  const eventLink = list.getByRole("link", {
    name: /12\/31 \(木\).*2026年.*テスト公演.*テスト会場/u,
  });
  expect(eventLink.getAttribute("href")).toBe("/events/example-event");
  expect(eventLink.querySelector("time")?.getAttribute("datetime")).toBe("2026-12-31");
});
