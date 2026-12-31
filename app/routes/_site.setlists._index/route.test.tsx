import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, createRoutesStub, RouterProvider, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseSetlist } from "~/features/events/setlist.ts";
import { SetlistEvent } from "~/features/setlists/searchData.ts";
import { PerformedSongs } from "~/features/songs/songsFiltered.ts";
import SetlistsPage from "./route.tsx";

// 表示領域の変化だけを模擬し、Embla本体のslidesInView通知を使う。
class TestIntersectionObserver implements IntersectionObserver {
  static instances: TestIntersectionObserver[] = [];
  readonly root = null;
  readonly rootMargin = "0px";
  readonly scrollMargin = "0px";
  readonly thresholds = [0];
  readonly targets: Element[] = [];
  constructor(private readonly callback: IntersectionObserverCallback) {
    TestIntersectionObserver.instances.push(this);
  }
  observe(target: Element) {
    this.targets.push(target);
  }
  unobserve(target: Element) {
    const index = this.targets.indexOf(target);
    if (index >= 0) {
      this.targets.splice(index, 1);
    }
  }
  disconnect() {
    this.targets.length = 0;
  }
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
  show(indexes: number[]) {
    const entries = this.targets.map((target, index): IntersectionObserverEntry => ({
      target,
      isIntersecting: indexes.includes(index),
      intersectionRatio: indexes.includes(index) ? 1 : 0,
      boundingClientRect: target.getBoundingClientRect(),
      intersectionRect: target.getBoundingClientRect(),
      rootBounds: null,
      time: performance.now(),
    }));
    this.callback(entries, this);
  }
}
const showSlides = (...indexes: number[]) =>
  act(() => {
    TestIntersectionObserver.instances
      .filter((observer) => observer.targets[0]?.classList.contains("basis-full"))
      .forEach((observer) => observer.show(indexes));
  });

const drag = (target: Element, direction: "next" | "previous" = "next") => {
  const startX = direction == "next" ? 500 : 100;
  const endX = direction == "next" ? 100 : 500;
  fireEvent.mouseDown(target, { clientX: startX, clientY: 300, button: 0, buttons: 1 });
  fireEvent.mouseMove(target, { clientX: 300, clientY: 300, buttons: 1 });
  fireEvent.mouseMove(target, { clientX: endX, clientY: 300, buttons: 1 });
  fireEvent.mouseUp(target, { clientX: endX, clientY: 300, button: 0 });
};
const swipeDialog = (direction: "next" | "previous" = "next") => {
  const target = screen.getByRole("link", { name: /イベント詳細/u });
  drag(target, direction);
  // ブラウザがドラッグ後に発火するクリックを補い、Emblaのクリック抑止を消化する。
  fireEvent.click(target);
};

const dragDown = (target: Element) => {
  // happy-domには座標から要素を探すレイアウト処理がないため、指の下の要素を補う。
  vi.spyOn(document, "elementFromPoint").mockReturnValue(target);
  const touch = { identifier: 1, target, clientX: 100, clientY: 20 };
  fireEvent.touchStart(target, { touches: [touch], changedTouches: [touch] });
  const firstMoveTouch = { ...touch, clientY: 60 };
  fireEvent.touchMove(target, { touches: [firstMoveTouch], changedTouches: [firstMoveTouch] });
  const movedTouch = { ...touch, clientY: 520 };
  fireEvent.touchMove(target, { touches: [movedTouch], changedTouches: [movedTouch] });
  return () => fireEvent.touchEnd(target, { touches: [], changedTouches: [movedTouch] });
};

const swipeDown = (target: Element) => dragDown(target)();

const getSelectedEventHeading = (title: string) =>
  within(screen.getByRole("dialog", { name: "セットリスト" })).getByRole("heading", {
    name: title,
    level: 2,
  });

beforeEach(() => {
  TestIntersectionObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", TestIntersectionObserver);
  // happy-domにはレイアウトがないため、Emblaが測定するスライドの寸法を補う。
  Object.defineProperty(HTMLElement.prototype, "offsetParent", {
    configurable: true,
    get() {
      return document.body;
    },
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(700);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    if (!this.classList.contains("basis-full") || this.parentElement == null) {
      return 0;
    }
    return Array.from(this.parentElement.children).indexOf(this) * 648;
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, "offsetParent");
});
const events: SetlistEvent[] = ["ライブ A", "ライブ B"].map((title, i) => ({
  slug: `2026-09-27_test${i}`,
  date: "2026-09-27",
  title,
  summary: title,
  liveType: "SOLO",
  location: "テスト会場",
  acts: [
    {
      title: "昼公演",
      setlist: i == 0 ? [] : [{ kind: "song", index: 1, section: "main", songTitle: "テスト楽曲" }],
      links: [],
      songTitles: [],
      costumeNames: [],
      songCount: i == 0 ? 0 : 1,
      searchText: "",
    },
  ],
  actCount: 1,
  eventSearchText: "テスト会場",
}));
const setup = async (items = events) => {
  const Routes = createRoutesStub([
    {
      path: "/setlists",
      Component: SetlistsPage,
      loader: () => ({ events: items }),
    },
  ]);
  render(<Routes initialEntries={["/setlists"]} />);
  await screen.findByRole("heading", { name: "セットリスト", level: 1 });
};
const EventPage = () => {
  const navigate = useNavigate();
  return <button onClick={() => void navigate(-1)}>一覧へ戻る</button>;
};

describe("セットリストの一覧", () => {
  it("イベントの summary をカードの見出しと画像の代替テキストに使う", async () => {
    await setup([
      {
        ...events[0],
        title: "イベント詳細のタイトル",
        summary: "一覧用のイベント名",
        image: { path: "/test-event.webp", ref: "" },
      },
    ]);

    expect(screen.getByRole("heading", { name: "一覧用のイベント名", level: 2 })).toBeTruthy();
    expect(screen.getByRole("img", { name: "一覧用のイベント名" })).toBeTruthy();
  });
});

describe("セットリストのフィルタ", () => {
  it.each(["閉じる", "検索する", "Escape"])(
    "%s で閉じるとフィルタボタンにフォーカスを戻し、選択を保持する",
    async (action) => {
      await setup();
      const trigger = screen.getByRole("button", { name: "フィルタ" });
      fireEvent.click(trigger);
      const dialog = await screen.findByRole("dialog", { name: "フィルタ" });
      fireEvent.click(within(dialog).getByRole("checkbox", { name: "2025 年" }));
      if (action == "Escape") {
        fireEvent.keyDown(within(dialog).getByRole("button", { name: "閉じる" }), {
          key: "Escape",
          code: "Escape",
        });
      } else {
        fireEvent.click(within(dialog).getByRole("button", { name: new RegExp(action, "u") }));
      }
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(document.activeElement).toBe(trigger));
      fireEvent.click(trigger);
      const reopenedDialog = await screen.findByRole("dialog", { name: "フィルタ" });
      expect(
        within(reopenedDialog)
          .getByRole("checkbox", { name: "2025 年" })
          .getAttribute("aria-checked"),
      ).toBe("true");
    },
  );

  it("右へのスワイプで閉じる", async () => {
    await setup();
    fireEvent.click(screen.getByRole("button", { name: "フィルタ" }));
    const dialog = await screen.findByRole("dialog", { name: "フィルタ" });
    const target = within(dialog).getByRole("heading", { name: "フィルタ" });
    vi.spyOn(document, "elementFromPoint").mockReturnValue(target);
    const touch = { identifier: 1, target, clientX: 20, clientY: 100 };
    fireEvent.touchStart(target, { touches: [touch], changedTouches: [touch] });
    const firstMove = { ...touch, clientX: 60 };
    fireEvent.touchMove(target, { touches: [firstMove], changedTouches: [firstMove] });
    const moved = { ...touch, clientX: 520 };
    fireEvent.touchMove(target, { touches: [moved], changedTouches: [moved] });
    fireEvent.touchEnd(target, { touches: [], changedTouches: [moved] });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("縦へのスワイプでは閉じない", async () => {
    await setup();
    fireEvent.click(screen.getByRole("button", { name: "フィルタ" }));
    const dialog = await screen.findByRole("dialog", { name: "フィルタ" });
    await act(async () => swipeDown(within(dialog).getByRole("heading", { name: "フィルタ" })));
    expect(screen.getByRole("dialog", { name: "フィルタ" })).toBe(dialog);
  });
});

describe("セットリストのモーダル", () => {
  it("撮影可能のバッジを一覧カードと詳細の概要、対象曲に表示する", async () => {
    const song = PerformedSongs[0];
    await setup([
      events[0],
      {
        ...events[1],
        acts: [
          {
            ...events[1].acts[0],
            setlist: parseSetlist(["通常の曲", `[初披露][撮影可能]${song.name}`]),
            songTitles: ["通常の曲", song.name],
            songCount: 2,
            hasFirstPerformance: true,
          },
        ],
      },
    ]);
    const ordinaryCard = screen.getByRole("link", { name: /ライブ A/u });
    const cameraCard = screen.getByRole("link", { name: /ライブ B/u });
    expect(within(ordinaryCard).queryByText("撮影可能")).toBeNull();
    expect(within(cameraCard).getByText("撮影可能")).toBeTruthy();
    fireEvent.click(cameraCard);

    const detail = await screen.findByRole("dialog", { name: "セットリスト" });
    const songs = within(detail).getByRole("region", { name: "曲のリスト" });
    expect(within(detail).getAllByText("撮影可能")).toHaveLength(2);
    expect(within(songs).getAllByText("撮影可能")).toHaveLength(1);
    const cameraSong = within(songs).getByRole("link", {
      name: (name) => name.includes(song.name),
    });
    expect(within(cameraSong).getByText("初披露")).toBeTruthy();
    expect(within(cameraSong).getByText("撮影可能")).toBeTruthy();
  });

  it("ゲスト出演を一覧と詳細の両方でイベント出演と表示する", async () => {
    await setup([{ ...events[0], liveType: "GUEST" }]);
    const card = screen.getByRole("link", { name: /ライブ A/u });
    expect(within(card).getByText("イベント出演")).toBeTruthy();

    fireEvent.click(card);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(within(dialog).getByText("イベント出演")).toBeTruthy();
  });

  it("Drawerの上でコピー設定を操作し、Escapeや外側のクリックで設定だけを閉じる", async () => {
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ B/u }));
    const drawer = await screen.findByRole("dialog", { name: "セットリスト" });
    const settingsButton = within(drawer).getByRole("button", { name: "コピー設定" });
    settingsButton.focus();
    fireEvent.click(settingsButton);

    const settings = within(await screen.findByRole("dialog", { name: "コピー設定" }));
    const orderSwitch = settings.getByRole("switch", { name: "曲順を含める" });
    const mcSwitch = settings.getByRole("switch", { name: "MC を含める" });
    expect(document.activeElement).toBe(settingsButton);
    const initialOrder = orderSwitch.getAttribute("aria-checked");
    const initialMC = mcSwitch.getAttribute("aria-checked");

    orderSwitch.focus();
    expect(document.activeElement).toBe(orderSwitch);
    fireEvent.click(settings.getByText("曲順を含める"));
    expect(orderSwitch.getAttribute("aria-checked")).not.toBe(initialOrder);
    fireEvent.click(settings.getByText("MC を含める"));
    expect(mcSwitch.getAttribute("aria-checked")).not.toBe(initialMC);
    fireEvent.click(orderSwitch);
    fireEvent.click(mcSwitch);

    fireEvent.keyDown(mcSwitch, { key: "Escape", code: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "コピー設定" })).toBeNull());
    expect(screen.getByRole("dialog", { name: "セットリスト" })).toBe(drawer);
    await waitFor(() => expect(document.activeElement).toBe(settingsButton));

    fireEvent.click(settingsButton);
    await screen.findByRole("dialog", { name: "コピー設定" });
    const eventHeading = getSelectedEventHeading("ライブ B");
    fireEvent.pointerDown(eventHeading, { button: 0, pointerType: "mouse" });
    fireEvent.pointerUp(eventHeading, { button: 0, pointerType: "mouse" });
    fireEvent.click(eventHeading, { button: 0 });
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "コピー設定" })).toBeNull());
    expect(screen.getByRole("dialog", { name: "セットリスト" })).toBe(drawer);
  });

  it("別のライブへスワイプした後に戻ると、そのライブの曲リストの位置を復元する", async () => {
    const router = createMemoryRouter(
      [
        { path: "/setlists", Component: SetlistsPage, loader: () => ({ events }) },
        { path: "/events/:slug", Component: EventPage },
      ],
      { initialEntries: ["/setlists"] },
    );
    render(<RouterProvider router={router} />);
    await screen.findByRole("heading", { name: "セットリスト", level: 1 });
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const firstSongList = within(dialog).getByRole("region", { name: "曲のリスト" });
    act(() => {
      drag(firstSongList);
      firstSongList.scrollTop = 90;
      fireEvent.scroll(firstSongList);
    });
    expect(new URLSearchParams(router.state.location.search).get("event")).toBe(events[1].slug);
    await waitFor(() =>
      expect(router.state.location.state).toEqual({
        scrollTopsBySlug: { [events[0].slug]: 90 },
      }),
    );
    expect(firstSongList.scrollTop).toBe(90);
    await waitFor(() => expect(getSelectedEventHeading("ライブ B")).toBeTruthy());
    const secondSongList = within(dialog).getByRole("region", { name: "曲のリスト" });
    expect(secondSongList.scrollTop).toBe(0);
    secondSongList.scrollTop = 160;
    fireEvent.scroll(secondSongList);
    await waitFor(() =>
      expect(router.state.location.state).toEqual({
        scrollTopsBySlug: { [events[0].slug]: 90, [events[1].slug]: 160 },
      }),
    );
    // ドラッグ直後のクリック抑止を消化してからリンクを開く。
    fireEvent.click(secondSongList);
    fireEvent.click(within(dialog).getByRole("link", { name: /イベント詳細/u }));
    fireEvent.click(await screen.findByRole("button", { name: "一覧へ戻る" }));
    const restoredDialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(
      within(restoredDialog).getByRole("heading", { name: "ライブ B", level: 2 }),
    ).toBeTruthy();
    expect(within(restoredDialog).getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(160);
    drag(within(restoredDialog).getByRole("region", { name: "曲のリスト" }), "previous");
    await waitFor(() => expect(getSelectedEventHeading("ライブ A")).toBeTruthy());
    expect(within(restoredDialog).getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(90);
    expect(new URLSearchParams(router.state.location.search).get("event")).toBe(events[0].slug);
  });

  it("同じ一覧の履歴移動で URL が指定したスライドに切り替える", async () => {
    const router = createMemoryRouter(
      [{ path: "/setlists", Component: SetlistsPage, loader: () => ({ events }) }],
      {
        initialEntries: [
          {
            pathname: "/setlists",
            search: `?event=${events[0].slug}`,
            state: { setlistEventSlug: events[1].slug, scrollTopsBySlug: { [events[0].slug]: 45 } },
          },
          `/setlists?event=${events[1].slug}`,
        ],
      },
    );
    render(<RouterProvider router={router} />);
    await screen.findByRole("dialog", { name: "セットリスト" });
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();

    await act(() => router.navigate(-1));
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    expect(screen.getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(45);

    await act(() => router.navigate(1));
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
    expect(screen.getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(0);
  });

  it("URL 更新前にスワイプで元のライブへ戻った場合は最後の選択を表示する", async () => {
    const router = createMemoryRouter(
      [{ path: "/setlists", Component: SetlistsPage, loader: () => ({ events }) }],
      { initialEntries: [`/setlists?event=${events[0].slug}`] },
    );
    render(<RouterProvider router={router} />);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const track = within(dialog).getByRole("region", { name: "曲のリスト" });

    act(() => {
      drag(track);
      drag(track, "previous");
    });
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    expect(new URLSearchParams(router.state.location.search).get("event")).toBe(events[0].slug);
  });

  it("カードから概要とセトリを開き、閉じるとカードに戻る", async () => {
    await setup([
      { ...events[0], image: { path: "/events/test.jpg", ref: "https://example.com" } },
      events[1],
    ]);
    expect(screen.queryByRole("link", { name: /イベント詳細/u })).toBeNull();
    expect(screen.queryByRole("dialog", { name: "セットリスト" })).toBeNull();
    fireEvent.change(screen.getByPlaceholderText("イベント・曲・衣装・会場で検索"), {
      target: { value: "テスト会場" },
    });
    await screen.findByText("検索: テスト会場");
    const card = screen.getByRole("link", { name: /ライブ A/u });
    card.focus();
    fireEvent.click(card);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    expect(within(dialog).getByRole("img", { name: "ライブ A" })).toBeTruthy();
    expect(within(dialog).getAllByText("テスト会場")[0]).toBeTruthy();
    expect(
      within(dialog)
        .getByRole("link", { name: /イベント詳細/u })
        .getAttribute("href"),
    ).toBe("/events/2026-09-27_test0");
    const songList = within(dialog).getByRole("region", { name: "曲のリスト" });
    const eventLink = within(dialog).getByRole("link", { name: /イベント詳細/u });
    expect(songList.contains(eventLink)).toBe(false);
    expect(songList.parentElement?.contains(eventLink)).toBe(true);
    expect(songList.parentElement?.contains(getSelectedEventHeading("ライブ A"))).toBe(false);
    expect(within(dialog).getByText("セットリスト未登録")).toBeTruthy();
    expect(within(dialog).queryByRole("button", { name: "前のライブ" })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: "次のライブ" })).toBeNull();
    expect(within(dialog).queryByText("1 / 2")).toBeNull();
    expect(within(dialog).queryByText("初披露")).toBeNull();
    expect(within(dialog).getAllByText("該当")[0]).toBeTruthy();
    expect(within(dialog).queryAllByText("スワイプで移動")).toHaveLength(0);
    expect(within(dialog).getByRole("heading", { name: "セットリスト", level: 2 })).toBeTruthy();
    expect(within(dialog).queryByRole("button", { name: "セットリストを閉じる" })).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(card));
  });

  it("Escape で詳細を閉じると、開いたカードにフォーカスを戻す", async () => {
    await setup();
    const card = screen.getByRole("link", { name: /ライブ A/u });
    card.focus();
    fireEvent.click(card);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const closeButton = within(dialog).getByRole("button", { name: "閉じる" });
    closeButton.focus();
    fireEvent.keyDown(closeButton, { key: "Escape", code: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(card));
  });

  it("一覧の端を越える方向へスワイプしても移動しない", async () => {
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    await screen.findByRole("dialog", { name: "セットリスト" });
    swipeDialog("previous");
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    swipeDialog();
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
    swipeDialog();
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
  });

  it("スワイプで切り替えて閉じても、次に選んだカードのライブから開く", async () => {
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    await screen.findByRole("dialog", { name: "セットリスト" });
    swipeDialog();
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "次のライブ" })).toBeNull();
    swipeDialog("previous");
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "前のライブ" })).toBeNull();
    swipeDialog();
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    await screen.findByRole("dialog", { name: "セットリスト" });
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
  });

  it("先読み前にスワイプしても、選択した詳細をすぐ表示する", async () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    await screen.findByRole("dialog");

    swipeDialog();
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
    expect(screen.getByText("テスト楽曲")).toBeTruthy();

    act(() => {
      vi.advanceTimersToNextFrame();
    });
    act(() => {
      vi.advanceTimersToNextFrame();
    });
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
  });

  it("表示領域の前後3件だけを描画し、範囲外の詳細は破棄して戻ると再描画する", async () => {
    const items = Array.from({ length: 41 }, (_, index) => ({
      ...events[0],
      slug: `live-${index}`,
      title: `ライブ ${index}`,
      summary: `ライブ ${index}`,
      location: `会場 ${index}`,
    }));
    const router = createMemoryRouter(
      [{ path: "/setlists", Component: SetlistsPage, loader: () => ({ events: items }) }],
      { initialEntries: ["/setlists"] },
    );
    render(<RouterProvider router={router} />);
    await screen.findByRole("heading", { name: "セットリスト", level: 1 });
    fireEvent.click(screen.getByRole("link", { name: /ライブ 20/u }));
    const dialog = await screen.findByRole("dialog");
    const details = within(dialog);
    await details.findByText("会場 17");
    const songList = details.getByRole("region", { name: "曲のリスト" });
    songList.scrollTop = 75;
    fireEvent.scroll(songList);
    await waitFor(() =>
      expect(router.state.location.state).toEqual({
        scrollTopsBySlug: { "live-20": 75 },
      }),
    );
    Array.from({ length: 7 }, (_, index) => index + 17).forEach((index) => {
      expect(details.getByText(`会場 ${index}`)).toBeTruthy();
    });
    expect(details.queryByText("会場 16")).toBeNull();
    expect(details.queryByText("会場 24")).toBeNull();
    // 選択変更・停止を待たず、隣のスライドが見えた時点で先読みする。
    showSlides(20, 21);
    expect(details.getByText("会場 24")).toBeTruthy();
    showSlides(30);
    expect(details.getByText("会場 33")).toBeTruthy();
    expect(details.queryByText("会場 34")).toBeNull();
    expect(details.queryByText("会場 17")).toBeNull();
    expect(details.queryByText("会場 20")).toBeNull();
    showSlides(10);
    expect(details.getByText("会場 7")).toBeTruthy();
    expect(details.queryByText("会場 6")).toBeNull();
    expect(details.queryByText("会場 33")).toBeNull();
    showSlides();
    expect(details.getByText("会場 7")).toBeTruthy();
    showSlides(0);
    expect(details.getByText("会場 0")).toBeTruthy();
    showSlides(40);
    expect(details.getByText("会場 40")).toBeTruthy();
    expect(details.queryByText("会場 0")).toBeNull();
    showSlides(20);
    expect(details.getByText("会場 20")).toBeTruthy();
    expect(details.queryByText("会場 40")).toBeNull();
    expect(details.getByRole("region", { name: "曲のリスト" }).scrollTop).toBe(75);
    fireEvent.click(details.getByRole("button", { name: "閉じる" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("link", { name: /ライブ 20/u }));
    const reopened = within(await screen.findByRole("dialog"));
    expect(reopened.queryByText("会場 0")).toBeNull();
    expect(reopened.queryByText("会場 40")).toBeNull();
  });

  it("連続して進んでも詳細の描画数が増え続けない", async () => {
    const items = Array.from({ length: 21 }, (_, index) => ({
      ...events[0],
      slug: `live-${index}`,
      title: `ライブ ${index}`,
      summary: `ライブ ${index}`,
      location: `会場 ${index}`,
    }));
    await setup(items);
    fireEvent.click(screen.getByRole("link", { name: /ライブ 0\b/u }));
    const details = within(await screen.findByRole("dialog"));
    await details.findByText("会場 3");
    Array.from({ length: 21 }, (_, index) => index).forEach((index) => {
      if (index > 0) {
        swipeDialog();
      }
      showSlides(index);
      expect(getSelectedEventHeading(`ライブ ${index}`)).toBeTruthy();
      expect(details.getByText(`会場 ${index}`)).toBeTruthy();
      expect(details.getAllByText(/^会場 /u).length).toBeLessThanOrEqual(7);
      if (index > 3) {
        expect(details.queryByText(`会場 ${index - 4}`)).toBeNull();
      }
    });
    showSlides(0);
    expect(details.getByText("会場 0")).toBeTruthy();
    expect(details.queryByText("会場 20")).toBeNull();
  });

  it("詳細を左へドラッグすると次のライブへ移動する", async () => {
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    const dialog = await screen.findByRole("dialog");
    drag(within(dialog).getByText("セットリスト未登録"));
    await waitFor(() => expect(getSelectedEventHeading("ライブ B")).toBeTruthy());
  });

  it("閉じるボタン内のアイコンからドラッグしても移動せず、クリックで閉じる", async () => {
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const closeButton = within(dialog).getByRole("button", { name: "閉じる" });
    drag(closeButton.querySelector("svg") ?? closeButton);
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    fireEvent.click(closeButton);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("操作領域を下へスワイプすると詳細を閉じる", async () => {
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const controls = within(dialog).getByRole("group", { name: "カルーセルの操作" });
    swipeDown(controls);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("URL の更新を待つ間もスワイプを離した位置から詳細を閉じる", async () => {
    let completeCloseNavigation!: () => void;
    const closeNavigation = new Promise<void>((resolve) => {
      completeCloseNavigation = resolve;
    });
    const search = `?event=${events[0].slug}`;
    const router = createMemoryRouter(
      [
        {
          path: "/setlists",
          Component: SetlistsPage,
          loader: () => ({ events }),
          HydrateFallback: () => null,
        },
      ],
      {
        initialEntries: [`/setlists${search}`],
        async dataStrategy({ matches, request }) {
          if (new URL(request.url).search == "") {
            await closeNavigation;
          }
          return Object.fromEntries(
            await Promise.all(
              matches
                .filter((match) => match.shouldCallHandler())
                .map(async (match) => [match.route.id, await match.resolve()]),
            ),
          );
        },
      },
    );
    render(<RouterProvider router={router} />);
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const controls = within(dialog).getByRole("group", { name: "カルーセルの操作" });
    // happy-domではCSSのトランジションが動かないため、完了を手動で通知する。
    const closingAnimation = new Animation();
    vi.spyOn(dialog, "getAnimations").mockReturnValue([closingAnimation]);

    const release = dragDown(controls);
    const dragOffset = () => dialog.style.getPropertyValue("--drawer-swipe-movement-y");
    const releaseOffset = dragOffset();
    expect(Number.parseFloat(releaseOffset)).toBeGreaterThan(0);
    release();

    await act(async () => {
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });
    });
    expect(router.state.location.search).toBe(search);
    expect(dragOffset()).toBe(releaseOffset);
    expect(dialog.hasAttribute("data-ending-style")).toBe(true);

    completeCloseNavigation();
    await waitFor(() => expect(router.state.location.search).toBe(""));
    await act(async () => closingAnimation.finish());
    await waitFor(() => expect(dialog.isConnected).toBe(false));
  });

  it("曲のリストのスクロール途中では下へスワイプしても詳細を閉じない", async () => {
    await setup();
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const songList = within(dialog).getByRole("region", { name: "曲のリスト" });
    songList.style.overflowY = "auto";
    Object.defineProperties(songList, {
      clientHeight: { configurable: true, value: 200 },
      scrollHeight: { configurable: true, value: 1200 },
    });
    songList.scrollTop = 180;
    await act(async () => swipeDown(songList));
    expect(screen.getByRole("dialog", { name: "セットリスト" })).toBe(dialog);
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
  });

  it.each(["画像", "タイトル"])("メタデータの%s を下へスワイプすると詳細を閉じる", async (area) => {
    await setup([
      { ...events[0], image: { path: "/events/test.jpg", ref: "https://example.com" } },
      events[1],
    ]);
    fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
    const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
    const target =
      area == "画像"
        ? within(dialog).getByRole("img", { name: "ライブ A" })
        : getSelectedEventHeading("ライブ A");
    swipeDown(target);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it.each(["曲のリスト", "イベント詳細リンク"])(
    "%s を下へスワイプしても詳細を閉じない",
    async (area) => {
      await setup();
      fireEvent.click(screen.getByRole("link", { name: /ライブ A/u }));
      const dialog = await screen.findByRole("dialog", { name: "セットリスト" });
      const target =
        area == "曲のリスト"
          ? within(dialog).getByRole("region", { name: "曲のリスト" })
          : within(dialog).getByRole("link", { name: /イベント詳細/u });
      await act(async () => swipeDown(target));
      expect(screen.getByRole("dialog", { name: "セットリスト" })).toBe(dialog);
      expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    },
  );

  it("左右のスワイプで前後のライブへ移動できる", async () => {
    await setup([
      events[0],
      {
        ...events[1],
        acts: events[1].acts.map((stage) => ({
          ...stage,
          setlist: stage.setlist.map((segment) =>
            segment.kind == "song" ? { ...segment, isFirstPerformance: true } : segment,
          ),
        })),
      },
    ]);
    fireEvent.click(screen.getByRole("link", { name: /ライブ B/u }));
    const dialog = await screen.findByRole("dialog");
    // 概要と楽曲の両方に初披露を表示する。
    expect(within(dialog).getAllByText("初披露")).toHaveLength(2);
    swipeDialog("previous");
    expect(getSelectedEventHeading("ライブ A")).toBeTruthy();
    swipeDialog();
    expect(getSelectedEventHeading("ライブ B")).toBeTruthy();
    expect(within(dialog).getAllByText("初披露")).toHaveLength(2);
  });
});
