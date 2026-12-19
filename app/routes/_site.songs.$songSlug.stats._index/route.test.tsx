import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Outlet, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mockChartLayout } from "~/components/charts/chartTestUtils.ts";
import type { LiveType } from "~/features/events/EventType.ts";
import { ALL_SONGS } from "~/features/songs/songs.ts";
import { LivesForSong, SimpleSongActivity } from "~/features/stats/songs/lives.ts";
import { SongOutletContext } from "~/routes/_site.songs.$songSlug/useSongOutletContext.ts";
import Component from "./route.tsx";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 9, 31, 12));
  mockChartLayout(() => new DOMRect(0, 0, 640, 256));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const activity = (date: string, slug: string, title: string, count = 1): SimpleSongActivity => ({
  event: { slug, title, date, liveType: "SOLO" },
  segments: Array.from({ length: count }, (_, index) => ({ index, section: "main" })),
});
const performances: LivesForSong = {
  slug: "test",
  name: "テスト楽曲",
  count: 5,
  cameraCaptureAllowedCount: 3,
  costumeStats: [],
  performanceRanking: { rank: 2, songCount: 60 },
  recentPerformanceRate: { performedCount: 1, eventCount: 2 },
  lives: [
    activity("2026-01-10", "last", "最新公演"),
    activity("2026-01-01", "day", "昼公演", 2),
    activity("2026-01-04", "middle", "中間公演"),
    activity("2026-01-01", "night", "夜公演"),
  ],
};
const renderPage = (overrides: Partial<SongOutletContext> = {}) => {
  const context: SongOutletContext = {
    track: { ...ALL_SONGS[0], liveDebut: "2022-08-07" },
    performances,
    isLoading: false,
    ...overrides,
  };
  return render(
    <MemoryRouter>
      <Routes>
        <Route element={<Outlet context={context} />}>
          <Route path="/" element={<Component />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
};

describe("楽曲の統計ページ", () => {
  it("ライブカテゴリごとの回数と割合を表示し、ゲスト出演もイベント出演に合算する", () => {
    const entries: { liveType: LiveType | undefined; count: number }[] = [
      { liveType: "GUEST", count: 2 },
      { liveType: "INVITED_SOLO", count: 3 },
      { liveType: "EVENT_LIVE", count: 1 },
      { liveType: undefined, count: 2 },
      { liveType: "SOLO", count: 2 },
    ];
    const lives = entries.map(({ liveType, count }, index) => {
      const live = activity("2026-01-01", `live-${index}`, `公演 ${index}`, count);
      live.event.liveType = liveType;
      return live;
    });
    renderPage({ performances: { ...performances, count: 10, lives } });

    const section = within(screen.getByRole("region", { name: "ライブ種別" }));
    expect(
      section
        .getAllByRole("row")
        .slice(1)
        .map((row) => row.textContent),
    ).toEqual(["イベント出演6回60.0%", "ワンマン2回20.0%", "不明2回20.0%"]);
    expect(section.queryByText("ゲスト出演")).toBeNull();
  });

  it("サマリーに累計回数、公演数、順位、披露率、撮影可能数を表示する", () => {
    renderPage();
    const summary = within(screen.getByRole("region", { name: "サマリー" }));
    expect(summary.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "累計披露回数",
      "累計披露公演数",
      "披露回数順位",
      "直近の披露率",
      "撮影可能数",
    ]);
    expect(summary.getByText("5").textContent).toBe("5回");
    expect(summary.getByText("4").textContent).toBe("4公演");
    expect(summary.getByText("披露回数順位")).toBeTruthy();
    expect(summary.getByText("2").textContent).toBe("2位");
    expect(summary.getByText("全 60 曲")).toBeTruthy();
    expect(summary.getByText("3").textContent).toBe("3回");
    expect(summary.getByText("50.0").textContent).toBe("50.0%");
    expect(summary.getByText("1 / 2 公演")).toBeTruthy();
  });

  it("ページ末尾の披露日セクションに日付、経過日数、公演へのリンクを表示する", () => {
    renderPage();
    expect(screen.getAllByRole("heading", { level: 2 }).at(-1)?.textContent).toBe("披露日");
    const dates = within(screen.getByRole("region", { name: "披露日" }));
    expect(dates.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "最近の披露",
      "初披露",
    ]);
    expect(dates.getByText("2026年01月01日")).toBeTruthy();
    expect(dates.getByText("2026年01月10日")).toBeTruthy();
    expect(dates.queryByText("2022年08月07日")).toBeNull();
    expect(dates.getByText("0 年 303 日前 / 303日前")).toBeTruthy();
    const firstLink = dates.getByRole("link", { name: /初披露/u });
    expect(firstLink.getAttribute("href")).toBe("/events/day");
    expect(dates.getAllByRole("link")).toHaveLength(2);
    expect(dates.getByText("294 日前")).toBeTruthy();
    expect(dates.getByRole("link", { name: /最近の披露/u }).getAttribute("href")).toBe(
      "/events/last",
    );
    expect(dates.queryByText(/昼公演|夜公演|最新公演/u)).toBeNull();
  });

  it("旧データに順位と撮影可能数がない場合はダッシュを表示する", () => {
    renderPage({
      performances: {
        ...performances,
        performanceRanking: undefined,
        cameraCaptureAllowedCount: undefined,
      },
    });
    const summary = within(screen.getByRole("region", { name: "サマリー" }));
    expect(summary.getByText("披露回数順位")).toBeTruthy();
    expect(summary.getByText("撮影可能数")).toBeTruthy();
    expect(summary.getAllByText("—")).toHaveLength(2);
    expect(summary.getByText("集計データがありません。")).toBeTruthy();
    expect(summary.getByText("5").textContent).toBe("5回");
  });

  it("初披露日が未設定なら記録上の初日を表示する", () => {
    renderPage({ track: { ...ALL_SONGS[0], liveDebut: undefined } });
    expect(
      within(screen.getByRole("region", { name: "披露日" })).getByText("2026年01月01日"),
    ).toBeTruthy();
  });

  it.each(["2022-08-07", undefined])(
    "年の選択肢はliveDebut（%s）によらず記録上の初披露年から今年までになる",
    (liveDebut) => {
      renderPage({
        track: { ...ALL_SONGS[0], liveDebut },
        performances: {
          ...performances,
          lives: [
            ...performances.lives,
            activity("2024-08-01", "first", "初披露公演"),
            activity("2023-01-01", "empty", "披露のない公演", 0),
          ],
        },
      });
      const selector = within(screen.getByRole("combobox", { name: "表示する年" }));
      const years = selector
        .getAllByRole<HTMLOptionElement>("option")
        .map((option) => Number(option.value));

      expect(years).toHaveLength(3);
      expect(Math.min(...years)).toBe(2024);
      expect(Math.max(...years)).toBe(2026);
      expect(years).toContain(2025);
      expect(new Set(years).size).toBe(years.length);
    },
  );

  it("披露記録がない場合は2022年から今年までを選択できる", () => {
    renderPage({ performances: { ...performances, lives: [] } });
    const selector = within(screen.getByRole("combobox", { name: "表示する年" }));
    const years = selector
      .getAllByRole<HTMLOptionElement>("option")
      .map((option) => Number(option.value));

    expect(years).toHaveLength(5);
    expect(Math.min(...years)).toBe(2022);
    expect(Math.max(...years)).toBe(2026);
  });

  it("披露間隔は今日を使わず、同日の披露をまとめて計算した日数を表示する", () => {
    renderPage();
    const intervals = within(screen.getByRole("region", { name: "披露間隔" }));
    expect(intervals.getByText("6").textContent).toBe("6日");
    expect(intervals.getByText("4.5").textContent).toBe("4.5日");
    expect(intervals.queryByText(/直近.*披露間隔/u)).toBeNull();
    expect(intervals.queryByRole("link")).toBeNull();
  });

  it("月別の年を切り替え、披露のない月も含め、年別にも切り替えられる", () => {
    renderPage({
      performances: {
        ...performances,
        lives: [activity("2025-12-01", "past", "過去の公演"), ...performances.lives],
      },
    });
    const current = within(
      within(screen.getByRole("figure", { name: "2026年の月別披露回数" })).getByRole("table"),
    );
    expect(current.getAllByRole("row")).toHaveLength(13);
    expect(current.getByRole("row", { name: "10月 0" })).toBeTruthy();
    expect(current.getByRole("row", { name: "12月 データなし" })).toBeTruthy();
    fireEvent.change(screen.getByRole("combobox", { name: "表示する年" }), {
      target: { value: "2025" },
    });
    const past = within(
      within(screen.getByRole("figure", { name: "2025年の月別披露回数" })).getByRole("table"),
    );
    expect(past.getAllByRole("row")).toHaveLength(13);
    expect(past.getAllByText("0")).toHaveLength(11);
    expect(past.queryByText("データなし")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "年別" }));
    const yearly = within(
      within(screen.getByRole("figure", { name: "年別披露回数" })).getByRole("table"),
    );
    expect(yearly.getAllByRole("row")).toHaveLength(6);
    expect(yearly.getByRole("row", { name: "2022年 0" })).toBeTruthy();
    expect(yearly.getByRole("row", { name: "2025年 1" })).toBeTruthy();
    expect(yearly.getByRole("row", { name: "2026年 5" })).toBeTruthy();
  });

  it("活動年では8月7日で区切った披露回数を表示し、月別に戻ると選択年を維持する", () => {
    renderPage({
      performances: {
        ...performances,
        lives: [
          activity("2023-08-06", "first-year", "1年目の公演", 2),
          activity("2023-08-07", "second-year", "2年目の公演", 3),
          ...performances.lives,
        ],
      },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "表示する年" }), {
      target: { value: "2025" },
    });
    fireEvent.click(screen.getByRole("button", { name: "活動年" }));

    const chart = within(screen.getByRole("figure", { name: "活動年別披露回数" }));
    expect(chart.getByRole("columnheader", { name: "活動年" })).toBeTruthy();
    expect(chart.getByRole("row", { name: "1年目 2" })).toBeTruthy();
    expect(chart.getByRole("row", { name: "2年目 3" })).toBeTruthy();
    expect(chart.getByRole("row", { name: "3年目 0" })).toBeTruthy();
    expect(chart.getByRole("row", { name: "4年目 5" })).toBeTruthy();
    expect(chart.getByRole("row", { name: "5年目 0" })).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: "表示する年" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "月別" }));
    expect(screen.getByRole("figure", { name: "2025年の月別披露回数" })).toBeTruthy();
  });

  it("集計単位は常に1つ選択され、矢印キーでフォーカスを移動できる", async () => {
    renderPage();
    const group = within(screen.getByRole("group", { name: "集計単位" }));
    const monthly = group.getByRole("button", { name: "月別", pressed: true });
    const yearly = group.getByRole("button", { name: "年別", pressed: false });

    fireEvent.click(monthly);
    expect(monthly.getAttribute("aria-pressed")).toBe("true");

    act(() => monthly.focus());
    fireEvent.keyDown(monthly, { key: "ArrowRight" });
    await waitFor(() => expect(document.activeElement).toBe(yearly));

    fireEvent.click(yearly);
    expect(yearly.getAttribute("aria-pressed")).toBe("true");
    expect(monthly.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(yearly);
    expect(yearly.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("figure", { name: "年別披露回数" })).toBeTruthy();

    fireEvent.click(monthly);
    expect(monthly.getAttribute("aria-pressed")).toBe("true");
    expect(yearly.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("figure", { name: "2026年の月別披露回数" })).toBeTruthy();
  });

  it.each([
    { today: new Date(2026, 0, 31, 12), expected: "データなし" },
    { today: new Date(2026, 9, 31, 12), expected: "0回" },
  ])("記録のない2月は今日が $today のとき $expected と表示する", async ({ today, expected }) => {
    vi.setSystemTime(today);
    renderPage();
    const chart = within(screen.getByRole("figure", { name: "2026年の月別披露回数" }));
    const graph = chart.getByRole("application");
    fireEvent.focus(graph);
    fireEvent.keyDown(graph, { key: "ArrowRight" });

    await waitFor(() => expect(chart.getByRole("status").textContent).toContain(expected));
  });

  it("披露履歴がない場合も0件を表示し、間隔と披露率を算出できない理由を示す", () => {
    renderPage({
      performances: {
        ...performances,
        count: 0,
        cameraCaptureAllowedCount: 0,
        lives: [],
        recentPerformanceRate: { performedCount: 0, eventCount: 0 },
      },
    });
    const summary = within(screen.getByRole("region", { name: "サマリー" }));
    expect(summary.getAllByText("0").map((value) => value.textContent)).toEqual([
      "0回",
      "0公演",
      "0回",
    ]);
    const dates = within(screen.getByRole("region", { name: "披露日" }));
    expect(dates.getAllByText("記録なし")).toHaveLength(2);
    expect(dates.queryByRole("link")).toBeNull();
    expect(
      within(screen.getByRole("region", { name: "披露間隔" })).getByText(
        "この楽曲を披露したライブが見つかりませんでした。",
      ),
    ).toBeTruthy();
    expect(screen.getByText("集計対象の公演がありません。")).toBeTruthy();
    expect(screen.queryByText(/NaN|Infinity/u)).toBeNull();
    const categories = within(screen.getByRole("region", { name: "ライブ種別" }));
    expect(categories.queryByRole("table")).toBeNull();
    expect(categories.getByText("この楽曲を披露したライブが見つかりませんでした。")).toBeTruthy();
  });

  it("読み込み中と読み込み失敗を表示する", () => {
    const page = renderPage({ performances: undefined, isLoading: true });
    expect(screen.getByRole("status").textContent).toContain("読み込んでいます");
    page.unmount();
    renderPage({ performances: undefined });
    expect(screen.getByText("統計データを読み込めませんでした。")).toBeTruthy();
  });

  it("ページを開いたまま年が変わると、ブラウザの今日とグラフの現在年も更新する", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 30));
    renderPage();
    expect(screen.getByRole("figure", { name: "2026年の月別披露回数" })).toBeTruthy();

    await act(async () => vi.advanceTimersByTime(60_000));

    expect(screen.getByText("356 日前")).toBeTruthy();
    expect(
      within(
        within(screen.getByRole("figure", { name: "2027年の月別披露回数" })).getByRole("table"),
      ).getAllByRole("row"),
    ).toHaveLength(13);
  });
});
