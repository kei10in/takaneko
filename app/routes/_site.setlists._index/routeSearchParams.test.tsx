import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AllStageCostumes, 見上げるたびに恋をする衣装 } from "~/features/costumes/costumesStage.ts";
import { parseSetlist } from "~/features/events/setlist.ts";
import type { SetlistEvents } from "~/features/setlists/searchData.ts";
import { PerformedSongs } from "~/features/songs/songsFiltered.ts";
import Component, { shouldRevalidate } from "./route.tsx";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const events: SetlistEvents = [
  {
    slug: "2025-01-01_test",
    date: "2025-01-01",
    title: "テストライブ",
    summary: "テストライブ",
    liveType: "SOLO",
    actCount: 1,
    eventSearchText: "テストライブ",
    acts: [
      { setlist: [], links: [], songTitles: [], costumeNames: [], songCount: 0, searchText: "" },
    ],
  },
];

const renderPage = (initialEntries = ["/setlists"], items: SetlistEvents = events) => {
  const loader = vi.fn(() => ({ events: items }));
  const router = createMemoryRouter(
    [
      { path: "/setlists", Component, loader, shouldRevalidate, HydrateFallback: () => null },
      { path: "/events/:slug", Component: () => <h1>イベントページ</h1> },
      { path: "/songs/:slug", Component: () => <h1>楽曲ページ</h1> },
    ],
    { initialEntries },
  );
  render(<RouterProvider router={router} />);
  return { router, loader };
};

const searchInput = () =>
  screen.findByPlaceholderText<HTMLInputElement>("イベント・曲・衣装・会場で検索");

describe("セットリストの URL 同期", () => {
  it("カードのリンク先を開くと検索条件とセットリストを復元する", async () => {
    const source = "/setlists?q=テスト&y=2025&ref=shared";
    const items: SetlistEvents = [
      {
        ...events[0],
        slug: "2025-01-01_別のテスト公演",
        title: "別のテスト公演",
        summary: "別のテスト公演",
      },
      { ...events[0], slug: "2025-01-01_テストライブ 昼公演" },
    ];
    renderPage([source], items);
    const card = await screen.findByRole("link", { name: /テストライブ/u });
    const destination = new URL(
      card.getAttribute("href") ?? "",
      new URL(source, "https://example.com"),
    );
    expect(destination.searchParams.get("q")).toBe("テスト");
    expect(destination.searchParams.getAll("y")).toEqual(["2025"]);
    expect(destination.searchParams.get("ref")).toBe("shared");
    cleanup();

    const { router, loader } = renderPage([destination.pathname + destination.search], items);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(dialog).getByRole("heading", { name: "テストライブ" })).toBeTruthy();
    const songList = within(dialog).getByRole("region", { name: "曲のリスト" });
    songList.scrollTop = 90;
    fireEvent.scroll(songList);
    fireEvent.click(within(dialog).getByRole("link", { name: /イベント詳細/u }));
    await screen.findByRole("heading", { name: "イベントページ" });
    await act(() => router.navigate(-1));
    const restoredDialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(restoredDialog).getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(90);
    const loadsBeforeClose = loader.mock.calls.length;

    fireEvent.click(within(restoredDialog).getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(await searchInput()).toHaveProperty("value", "テスト");
    expect(Array.from(new URLSearchParams(router.state.location.search))).toEqual([
      ["q", "テスト"],
      ["y", "2025"],
      ["ref", "shared"],
    ]);
    expect(router.state.location.state).toBeNull();
    expect(loader).toHaveBeenCalledTimes(loadsBeforeClose);
  });

  it("検索結果の切り替え中も表示されているカードのリンクを開ける", async () => {
    const { router } = renderPage(["/setlists?q=テスト"]);
    const card = await screen.findByRole("link", { name: /テストライブ/u });

    await act(() => router.navigate("/setlists?q=該当なし", { flushSync: true }));
    await waitFor(() => expect(screen.queryByRole("link", { name: /テストライブ/u })).toBeNull());
    expect(
      new URL(card.getAttribute("href") ?? "", "https://example.com").searchParams.get("q"),
    ).toBe("テスト");
  });

  it("修飾クリックや中クリックではブラウザ標準のリンク操作を許す", async () => {
    const { router } = renderPage();
    const card = await screen.findByRole("link", { name: /テストライブ/u });
    vi.spyOn(window, "open").mockReturnValue(null);
    const linkActions = [
      new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true }),
      new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true }),
      new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 }),
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
    ];
    linkActions.forEach((event) => {
      expect(fireEvent(card, event)).toBe(true);
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(router.state.location.search).toBe("");
    });
  });

  it("閉じるアニメーション中のスクロールで URL や履歴を復元しない", async () => {
    const { router } = renderPage();
    await searchInput();
    fireEvent.click(screen.getByRole("link", { name: /テストライブ/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const songList = within(dialog).getByRole("region", { name: "曲のリスト" });
    songList.scrollTop = 180;
    fireEvent.scroll(songList);
    const savedState = {
      scrollTopsBySlug: { [events[0].slug]: 180 },
    };
    await waitFor(() => expect(router.state.location.state).toEqual(savedState));
    expect(new URLSearchParams(router.state.location.search).get("event")).toBe(events[0].slug);

    // happy-domではCSSのトランジションが動かないため、完了を手動で通知する。
    const closingAnimation = new Animation();
    const getAnimations = vi.spyOn(dialog, "getAnimations").mockReturnValue([closingAnimation]);
    act(() => {
      fireEvent.click(within(dialog).getByRole("button", { name: "閉じる" }));
      songList.scrollTop = 210;
      fireEvent.scroll(songList);
    });
    await waitFor(() => expect(getAnimations).toHaveBeenCalled());
    songList.scrollTop = 240;
    fireEvent.scroll(songList);
    expect(router.state.location.search).toBe("");
    expect(router.state.location.state).toBeNull();

    await act(async () => closingAnimation.finish());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(router.state.location.state).toBeNull());
  });

  it("カードの開閉で URL を置き換え、戻ると進むで URL に従って開閉する", async () => {
    const { router } = renderPage(["/setlists?y=2024", "/setlists?q=テスト"]);
    await searchInput();
    fireEvent.click(screen.getByRole("link", { name: /テストライブ/u }));
    await screen.findByRole("dialog", { name: "セットリスト" });
    expect(new URLSearchParams(router.state.location.search).get("event")).toBe(events[0].slug);
    expect(router.state.historyAction).toBe("REPLACE");

    await act(() => router.navigate(-1));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.location.search).toBe("?y=2024");

    await act(() => router.navigate(1));
    const reopenedDialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(reopenedDialog).getByRole("heading", { name: "テストライブ" })).toBeTruthy();
    fireEvent.click(within(reopenedDialog).getByRole("button", { name: "閉じる" }));
    expect(Array.from(new URLSearchParams(router.state.location.search))).toEqual([
      ["q", "テスト"],
    ]);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.historyAction).toBe("REPLACE");
  });

  it("検索条件から外れたイベントも URL で指定すると表示する", async () => {
    const params = new URLSearchParams({ q: "該当なし", event: events[0].slug });
    renderPage([`/setlists?${params}`]);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(dialog).getByRole("heading", { name: "テストライブ" })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByText("条件に一致するセットリストはありません。")).toBeTruthy();
  });

  it("検索条件外のイベントを閉じるアニメーション中に別のイベントを表示しない", async () => {
    const items = [
      events[0],
      {
        ...events[0],
        slug: "2025-01-01_別の公演",
        title: "別の公演",
        eventSearchText: "別の公演",
      },
    ];
    const params = new URLSearchParams({ q: "別の公演", event: events[0].slug });
    renderPage([`/setlists?${params}`], items);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const closingAnimation = new Animation();
    const getAnimations = vi.spyOn(dialog, "getAnimations").mockReturnValue([closingAnimation]);
    fireEvent.click(within(dialog).getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(getAnimations).toHaveBeenCalled());
    expect(dialog.textContent).toContain("テストライブ");
    expect(dialog.textContent).not.toContain("別の公演");
    await act(async () => closingAnimation.finish());
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("未知のイベントを指定した URL では案内を表示し、別のイベントを開かない", async () => {
    renderPage(["/setlists?event=missing"]);
    expect(await screen.findByText("指定されたセットリストは見つかりません。")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("link", { name: /テストライブ/u })).toBeTruthy();
  });

  it("不正な絞り込み条件を引き継がず、使った条件でカードのリンク先を開く", async () => {
    const params = new URLSearchParams(
      "q=テスト&q=該当なし&y=invalid&y=2025&y=2025&t=solo&t=all&s=missing&costume=missing&first=1&capture=1&cover=false&ref=a&ref=b",
    );
    params.append("event", "");
    params.append("event", events[0].slug);
    renderPage([`/setlists?${params}#section`]);

    expect((await searchInput()).value).toBe("テスト");
    expect(screen.getByText("指定されたセットリストは見つかりません。")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    const card = screen.getByRole("link", { name: /テストライブ/u });
    const destination = new URL(card.getAttribute("href") ?? "", "https://example.com");
    expect([...destination.searchParams]).toEqual([
      ["q", "テスト"],
      ["y", "2025"],
      ["t", "solo"],
      ["ref", "a"],
      ["ref", "b"],
      ["event", events[0].slug],
    ]);
    expect(destination.hash).toBe("#section");
  });

  it("ダイアログ内のイベントリンクから戻ると、同じダイアログが開く", async () => {
    const { router } = renderPage();
    await searchInput();
    fireEvent.click(screen.getByRole("link", { name: /テストライブ/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    fireEvent.click(within(dialog).getByRole("link", { name: /イベント詳細/u }));
    await screen.findByRole("heading", { name: "イベントページ" });
    await act(() => router.navigate(-1));
    expect(await screen.findByRole("dialog", { name: "セットリスト" })).toBeTruthy();
    expect(within(screen.getByRole("dialog")).getByText("テストライブ")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.location.state).toBeNull();
  });

  it("イベントページから戻ると曲のリストのスクロール位置を復元する", async () => {
    const { router } = renderPage();
    await searchInput();
    fireEvent.click(screen.getByRole("link", { name: /テストライブ/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const songList = within(dialog).getByRole("region", { name: "曲のリスト" });
    songList.scrollTop = 180;
    fireEvent.scroll(songList);
    await waitFor(() =>
      expect(router.state.location.state).toEqual({
        scrollTopsBySlug: { [events[0].slug]: 180 },
      }),
    );

    fireEvent.click(within(dialog).getByRole("link", { name: /イベント詳細/u }));
    await screen.findByRole("heading", { name: "イベントページ" });
    await act(() => router.navigate(-1));
    const restoredDialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(restoredDialog).getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(180);

    const closingSongList = within(restoredDialog).getByRole("region", {
      name: "曲のリスト",
    });
    fireEvent.click(within(restoredDialog).getByRole("button", { name: "閉じる" }));
    closingSongList.scrollTop = 240;
    fireEvent.scroll(closingSongList);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(router.state.location.state).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: /テストライブ/u }));
    const reopenedDialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(reopenedDialog).getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(0);
  });

  it("ダイアログ内の楽曲リンクから戻ると、同じダイアログが開く", async () => {
    const song = PerformedSongs[0];
    const songEvent: SetlistEvents = [
      {
        ...events[0],
        acts: [
          {
            ...events[0].acts[0],
            setlist: [{ kind: "song", index: 0, section: "main", songTitle: song.name }],
            songCount: 1,
          },
        ],
      },
    ];
    const { router } = renderPage(["/setlists"], songEvent);
    await searchInput();
    fireEvent.click(screen.getByRole("link", { name: /テストライブ/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const songList = within(dialog).getByRole("region", { name: "曲のリスト" });
    songList.scrollTop = 120;
    fireEvent.scroll(songList);
    fireEvent.click(within(dialog).getByRole("link", { name: new RegExp(song.name, "u") }));
    await screen.findByRole("heading", { name: "楽曲ページ" });
    await act(() => router.navigate(-1));
    const restoredDialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(restoredDialog).getByText(song.name)).toBeTruthy();
    expect(within(restoredDialog).getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(120);
  });

  it("URL の全条件をフォームに復元する", async () => {
    const params = new URLSearchParams({
      q: "テスト",
      s: PerformedSongs[0].slug,
      costume: AllStageCostumes[0].slug,
      first: "true",
      cover: "true",
      capture: "true",
    });
    params.append("y", "2025");
    params.append("y", "2024");
    params.append("t", "solo");
    params.append("t", "joint");
    renderPage([`/setlists?${params}`]);
    expect((await searchInput()).value).toBe("テスト");
    fireEvent.click(screen.getByRole("button", { name: "フィルタ" }));
    await screen.findByRole("dialog");
    [
      "2025 年",
      "2024 年",
      "ワンマン",
      "対バン",
      "初披露あり",
      "カバー曲あり",
      "撮影可能あり",
    ].forEach((name) => {
      expect(screen.getByRole("checkbox", { name }).getAttribute("aria-checked")).toBe("true");
    });
    expect(screen.getByLabelText("楽曲")).toHaveProperty("value", PerformedSongs[0].slug);
    expect(screen.getByLabelText("衣装")).toHaveProperty("value", AllStageCostumes[0].slug);
  });

  it("URL の衣装スラッグを対応する衣装名に変換して検索する", async () => {
    const costume = 見上げるたびに恋をする衣装;
    const items = [
      { ...events[0], title: "通常公演", summary: "通常公演" },
      {
        ...events[0],
        slug: "2025-01-01_衣装公演",
        title: "衣装公演",
        summary: "衣装公演",
        acts: [{ ...events[0].acts[0], costumeNames: [costume.name] }],
      },
    ];
    const params = new URLSearchParams({ costume: costume.slug });
    renderPage([`/setlists?${params}`], items);

    expect(await screen.findByRole("link", { name: /衣装公演/u })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /通常公演/u })).toBeNull();
  });

  it("入力で結果と URL を更新し、履歴を追加せず loader も再実行しない", async () => {
    const { router, loader } = renderPage(["/setlists?q=以前", "/setlists?q=テスト"]);
    const input = await searchInput();
    expect(screen.getByText("1 件 / 1 ステージ")).toBeDefined();
    fireEvent.change(input, { target: { value: "該当なし" } });
    await waitFor(() =>
      expect(router.state.location.search).toBe("?q=%E8%A9%B2%E5%BD%93%E3%81%AA%E3%81%97"),
    );
    expect(screen.getByText("0 件 / 0 ステージ")).toBeDefined();
    expect(router.state.historyAction).toBe("REPLACE");
    expect(router.state.preventScrollReset).toBe(true);
    expect(loader).toHaveBeenCalledTimes(1);
    await act(() => router.navigate(-1));
    expect(input.value).toBe("以前");
    await act(() => router.navigate(1));
    expect(input.value).toBe("該当なし");
  });

  it("フィルタを即時反映し、クリアでは全条件を削除する", async () => {
    const { router } = renderPage(["/setlists?q=テスト&ref=shared"]);
    const input = await searchInput();
    fireEvent.click(screen.getByRole("button", { name: "フィルタ" }));
    fireEvent.click(await screen.findByRole("checkbox", { name: "2025 年" }));
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).getAll("y")).toEqual(["2025"]),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "カバー曲あり" }));
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).get("cover")).toBe("true"),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "ワンマン" }));
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).getAll("t")).toEqual(["solo"]),
    );
    fireEvent.change(screen.getByLabelText("楽曲"), { target: { value: PerformedSongs[0].slug } });
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).get("s")).toBe(
        PerformedSongs[0].slug,
      ),
    );
    fireEvent.change(screen.getByLabelText("衣装"), {
      target: { value: AllStageCostumes[0].slug },
    });
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).get("costume")).toBe(
        AllStageCostumes[0].slug,
      ),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "初披露あり" }));
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).get("first")).toBe("true"),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "カバー曲あり" }));
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).has("cover")).toBe(false),
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "撮影可能あり" }));
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).get("capture")).toBe("true"),
    );
    fireEvent.click(screen.getByRole("button", { name: "クリア" }));
    await waitFor(() => expect(router.state.location.search).toBe("?ref=shared"));
    expect(input.value).toBe("");
    expect(screen.getByRole("checkbox", { name: "2025 年" }).getAttribute("aria-checked")).toBe(
      "false",
    );
  });

  it("撮影可能曲のあるライブを絞り込み、詳細で該当するステージを示す", async () => {
    const ordinaryAct = {
      ...events[0].acts[0],
      title: "昼公演",
      setlist: parseSetlist(["昼の曲"]),
      songTitles: ["昼の曲"],
      songCount: 1,
    };
    const { router } = renderPage(
      ["/setlists"],
      [
        { ...events[0], acts: [ordinaryAct] },
        {
          ...events[0],
          slug: "2025-01-01_camera",
          title: "撮影ありライブ",
          summary: "撮影ありライブ",
          actCount: 2,
          acts: [
            ordinaryAct,
            {
              ...ordinaryAct,
              title: "夜公演",
              setlist: parseSetlist(["[撮影可能]夜の曲"]),
              songTitles: ["夜の曲"],
            },
          ],
        },
      ],
    );
    await searchInput();
    expect(screen.getByRole("link", { name: /テストライブ/u })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "フィルタ" }));
    const filters = await screen.findByRole("dialog", { name: "フィルタ" });
    fireEvent.click(within(filters).getByRole("checkbox", { name: "撮影可能あり" }));
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).get("capture")).toBe("true"),
    );
    fireEvent.click(within(filters).getByRole("button", { name: /検索する/u }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "フィルタ" })).toBeNull());
    expect(screen.queryByRole("link", { name: /テストライブ/u })).toBeNull();

    fireEvent.click(screen.getByRole("link", { name: /撮影ありライブ/u }));
    const detail = await screen.findByRole("dialog", { name: "セットリスト" });
    const songs = within(detail).getByRole("region", { name: "曲のリスト" });
    expect(within(songs).getByText("昼の曲")).toBeTruthy();
    expect(within(songs).getByText("夜の曲")).toBeTruthy();
    expect(within(songs).getByText("該当").closest("section")?.textContent).toContain("夜公演");
  });

  it("履歴移動でフィルタの選択状態と結果を復元する", async () => {
    const { router } = renderPage(["/setlists?y=2024", "/setlists?y=2025"]);
    await searchInput();
    expect(screen.getByText("1 件 / 1 ステージ")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "フィルタ" }));
    await screen.findByRole("dialog");
    await act(() => router.navigate(-1));
    expect(screen.getByRole("checkbox", { name: "2024 年" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    expect(screen.getByRole("checkbox", { name: "2025 年" }).getAttribute("aria-checked")).toBe(
      "false",
    );
    expect(screen.getByText("0 件 / 0 ステージ")).toBeDefined();
  });

  it("IME 入力は変換確定後に URL に反映する", async () => {
    const { router } = renderPage();
    const input = await searchInput();
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "てすと" } });
    expect(input.value).toBe("てすと");
    expect(router.state.location.search).toBe("");
    fireEvent.compositionEnd(input, { target: { value: "テスト" } });
    await waitFor(() =>
      expect(new URLSearchParams(router.state.location.search).get("q")).toBe("テスト"),
    );
  });
});
