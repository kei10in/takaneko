import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, assert, describe, expect, it } from "vitest";
import { Topbar } from "./topbar.tsx";

afterEach(cleanup);

function CurrentPath() {
  const location = useLocation();
  return <output aria-label="現在のパス">{location.pathname}</output>;
}

function renderTopbar() {
  render(
    <MemoryRouter>
      <Topbar />
      <main>ページ本文</main>
      <CurrentPath />
    </MemoryRouter>,
  );
}

describe("Topbar", () => {
  it("開くボタンが閉じるボタンに切り替わり、同じ位置のボタンで閉じられる", async () => {
    renderTopbar();

    const openButton = screen.getByRole("button", { name: "メニューを開く" });
    expect(openButton.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("navigation", { name: "サイトメニュー" })).toBeNull();

    fireEvent.click(openButton);

    await screen.findByRole("navigation", { name: "サイトメニュー" });
    const closeButton = screen.getByRole("button", { name: "メニューを閉じる" });
    expect(closeButton.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: "サイトメニュー" })).toBeNull();
    });
    expect(screen.getByRole("button", { name: "メニューを開く" })).toBeTruthy();
  });

  it("メニュー内で Esc を押すと閉じ、開くボタンへフォーカスを戻す", async () => {
    renderTopbar();
    fireEvent.click(screen.getByRole("button", { name: "メニューを開く" }));

    const menu = await screen.findByRole("navigation", { name: "サイトメニュー" });
    const link = within(menu).getByRole("link", { name: "スケジュール" });
    link.focus();
    fireEvent.keyDown(link, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: "サイトメニュー" })).toBeNull();
    });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "メニューを開く" }));
  });

  it("モバイルのデータベースからイベント出演へ移動するとメニューを閉じる", async () => {
    renderTopbar();
    fireEvent.click(screen.getByRole("button", { name: "メニューを開く" }));

    const menu = await screen.findByRole("navigation", { name: "サイトメニュー" });
    const database = within(menu).getByText("データベース").closest("li");
    assert(database);
    fireEvent.click(within(database).getByRole("link", { name: "ライブ・イベントまとめ (β)" }));

    await waitFor(() => {
      expect(screen.queryByRole("navigation", { name: "サイトメニュー" })).toBeNull();
    });
    expect(screen.getByRole("status", { name: "現在のパス" }).textContent).toBe("/events/series");
  });

  it("デスクトップのデータベースからイベント出演へ移動できる", async () => {
    renderTopbar();
    fireEvent.click(screen.getByRole("button", { name: "データベース" }));

    const menu = await screen.findByRole("menu", { name: "データベース" });
    fireEvent.click(within(menu).getByRole("menuitem", { name: "ライブ・イベントまとめ (β)" }));

    expect(screen.getByRole("status", { name: "現在のパス" }).textContent).toBe("/events/series");
  });
});
