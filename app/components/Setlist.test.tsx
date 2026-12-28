import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { parseSetlist } from "~/features/events/setlist.ts";
import { Setlist } from "./Setlist.tsx";

afterEach(cleanup);

describe("Setlist", () => {
  it("演出タイプに応じたラベルを曲行に表示する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "[Cover] Song A",
            "[コラボ] Song B",
            "[楽曲交換] Song C",
            "[feat] Song D (Guest Artist)",
            "Song E",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(within(items[0]).getByText("Cover")).toBeTruthy();
    expect(within(items[1]).getByText("コラボ")).toBeTruthy();
    expect(within(items[2]).getByText("楽曲交換")).toBeTruthy();
    expect(within(items[3]).queryByText(/^(Cover|コラボ|楽曲交換|共演)$/u)).toBeNull();
    expect(within(items[3]).getByText("Song D")).toBeTruthy();
    expect(within(items[3]).getByText("ゲスト: Guest Artist")).toBeTruthy();
    expect(within(items[4]).queryByText(/^(Cover|コラボ|楽曲交換|共演)$/u)).toBeNull();
  });

  it("コラボとゲスト共演の出演者欄に明記されたたかねこのメンバーを含める", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "[コラボ] Song A (ハコニワリリィ: Hanon; 葉月紗蘭)",
            "[Feat] Song B (ハコニワリリィ: Hanon; 葉月紗蘭)",
            "[Feat] Song C (高嶺のなでしこ、東山恵里沙; ハコニワリリィ: Kotoha)",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("ハコニワリリィ (Hanon)、高嶺のなでしこ (葉月紗蘭)")).toBeTruthy();
    expect(screen.getByText("葉月紗蘭、ゲスト: ハコニワリリィ (Hanon)")).toBeTruthy();
    expect(screen.getByText("東山恵里沙、ゲスト: ハコニワリリィ (Kotoha)")).toBeTruthy();
  });

  it("ゲストと共演したカバー曲に Cover ラベル、原曲アーティスト、ゲスト名を表示する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "[Cover: Original Artist][feat] Song A (高嶺のなでしこ、Guest Artist)",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    const item = within(screen.getByRole("listitem"));
    expect(item.getByText("Cover")).toBeTruthy();
    expect(item.getByText("Original Artist")).toBeTruthy();
    expect(item.getByText("ゲスト: Guest Artist")).toBeTruthy();
  });

  it("ゲスト共演の外部出演者を一つのラベルの後にまとめる", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "[feat] SongD (高嶺のなでしこ、ほげ、ぴよ)",
            "[Feat] Song E (ハコニワリリィ: Hanon; ぴよ)",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("ゲスト: ほげ、ぴよ")).toBeTruthy();
    expect(screen.getByText("ゲスト: ハコニワリリィ (Hanon)、ぴよ")).toBeTruthy();
  });

  it("共演者が多い曲でも曲名の下に出演者全員を表示する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "[コラボ]初恋のひと。 (TEAM SHACHI: 秋本帆華、咲良菜緒、坂本遥奈; FRUITS ZIPPER: 櫻井優衣; 橋本桃呼、東山恵里沙、日向端ひな、星谷美来、松本ももな、籾山ひめり)",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    const item = within(screen.getByRole("listitem"));
    const title = item.getByText("初恋のひと。");
    const performers = item.getByText(
      "TEAM SHACHI (秋本帆華、咲良菜緒、坂本遥奈)、FRUITS ZIPPER (櫻井優衣)、高嶺のなでしこ (橋本桃呼、東山恵里沙、日向端ひな、星谷美来、松本ももな、籾山ひめり)",
    );
    expect(
      title.compareDocumentPosition(performers) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it.each(["Cover", "コラボ", "楽曲交換"])("%s の曲行に原曲アーティストを表示する", (tag) => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([`[${tag}: Artist A] Song A`, `[${tag}] Song B`])}
          links={[]}
        />
      </MemoryRouter>,
    );

    const [withArtist, withoutArtist] = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(within(withArtist).getByText("Artist A")).toBeTruthy();
    expect(within(withoutArtist).queryByText("Artist A")).toBeNull();
  });

  it("ユニット曲にメンバーカラーと名前を記載順に表示する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "Song A (葉月紗蘭、東山恵里沙)",
            "Song B",
            "Song C (高嶺のなでしこ: 葉月紗蘭、東山恵里沙)",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    const [withMembers, withoutMembers, withGroupedMembers] = within(
      screen.getByRole("list"),
    ).getAllByRole("listitem");
    expect(within(withMembers).getByText("Song A")).toBeTruthy();
    expect(within(withoutMembers).getByText("Song B")).toBeTruthy();
    const firstMember = within(withMembers).getByText("葉月紗蘭");
    const secondMember = within(withMembers).getByText("東山恵里沙");
    expect(firstMember.textContent).toBe("🤍 葉月紗蘭");
    expect(secondMember.textContent).toBe("🧡 東山恵里沙");
    expect(
      firstMember.compareDocumentPosition(secondMember) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(within(withoutMembers).queryByText("葉月紗蘭")).toBeNull();
    expect(within(withoutMembers).queryByText("東山恵里沙")).toBeNull();
    expect(within(withGroupedMembers).getByText("Song C")).toBeTruthy();
    expect(within(withGroupedMembers).getByText("葉月紗蘭").textContent).toBe("🤍 葉月紗蘭");
    expect(within(withGroupedMembers).getByText("東山恵里沙").textContent).toBe("🧡 東山恵里沙");
  });

  it.each([
    ["全員", "全員"],
    ["TEAM SHACHI、Kotoha", "TEAM SHACHI、Kotoha"],
    ["Kotoha; 0: A; 葉月紗蘭; 0: B", "Kotoha、0 (A、B)、高嶺のなでしこ (葉月紗蘭)"],
    ["高嶺のなでしこ、TEAM SHACHI", "TEAM SHACHI、高嶺のなでしこ"],
    ["高嶺のなでしこ: 葉月紗蘭; TEAM SHACHI", "TEAM SHACHI、高嶺のなでしこ (葉月紗蘭)"],
    [
      "ハコニワリリィ: Hanon; 葉月紗蘭; ハコニワリリィ: Kotoha",
      "ハコニワリリィ (Hanon、Kotoha)、高嶺のなでしこ (葉月紗蘭)",
    ],
  ])("出演者が「%s」のとき出演者欄に「%s」と表示する", (performers, performerText) => {
    render(
      <MemoryRouter>
        <Setlist setlist={parseSetlist([`Song A (${performers})`])} links={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Song A")).toBeTruthy();
    expect(screen.getByText(performerText)).toBeTruthy();
    expect(screen.queryByText("🤍")).toBeNull();
  });

  it("高嶺のなでしこ全体で単独出演する曲には出演者名を表示しない", () => {
    render(
      <MemoryRouter>
        <Setlist setlist={parseSetlist(["Song A (高嶺のなでしこ)"])} links={[]} />
      </MemoryRouter>,
    );

    expect(screen.getByText("Song A")).toBeTruthy();
    expect(screen.queryByText("高嶺のなでしこ")).toBeNull();
  });

  it("構造化された出演者は同名でもアーティストとして表示する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={[
            {
              kind: "song",
              section: "main",
              index: 0,
              songTitle: "Song A",
              isFeatured: true,
              performers: [
                { kind: "artist", name: "高嶺のなでしこ" },
                { kind: "artist", name: "TEAM SHACHI" },
              ],
            },
          ]}
          links={[]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("ゲスト: 高嶺のなでしこ、TEAM SHACHI")).toBeTruthy();
  });

  it("高嶺のなでしこが参加した曲にだけ衣装を表示する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "Song A (TEAM SHACHI)",
            "Song B",
            "衣装: アンチファン衣装",
            "セクション: ゲストパート (TEAM SHACHI)",
            "Song C",
            "[コラボ] Song D (TEAM SHACHI、葉月紗蘭)",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    const [guest, group, , guestSection, collaboration] = screen.getAllByRole("listitem");
    expect(within(guest).getByText("Song A")).toBeTruthy();
    expect(within(guest).getByText("TEAM SHACHI")).toBeTruthy();
    expect(within(guest).queryByText("衣装不明")).toBeNull();
    expect(within(group).getByText("衣装不明")).toBeTruthy();
    expect(within(guestSection).getByText("Song C")).toBeTruthy();
    expect(within(guestSection).getByText("TEAM SHACHI")).toBeTruthy();
    expect(within(guestSection).queryByText("アンチファン衣装")).toBeNull();
    expect(within(guestSection).queryByText("衣装不明")).toBeNull();
    expect(within(collaboration).getByText("アンチファン衣装")).toBeTruthy();
  });

  it("セクションを曲番のない見出しとして表示し、後続の曲番をリセットして曲数を維持する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={parseSetlist([
            "衣装: アンチファン衣装",
            "テスト楽曲 A",
            "セクション: スペシャルパート",
            "テスト楽曲 B",
            "アンコール",
            "テスト楽曲 C",
          ])}
          links={[]}
        />
      </MemoryRouter>,
    );

    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(5);
    expect(within(items[0]).getByText("1")).toBeTruthy();
    expect(items[1].textContent).toBe("スペシャルパート");
    expect(within(items[2]).getByText("1")).toBeTruthy();
    expect(within(items[2]).getByText("テスト楽曲 B")).toBeTruthy();
    expect(within(items[2]).getByText("アンチファン衣装")).toBeTruthy();
    expect(items[3].textContent).toBe("アンコール");
    expect(within(items[4]).getByText("1")).toBeTruthy();
    expect(screen.getByText("3 曲")).toBeTruthy();
  });

  it("タイトル付きのアンコールは接頭辞を含めて表示する", () => {
    render(
      <MemoryRouter>
        <Setlist setlist={parseSetlist(["アンコール: コラボ", "テスト楽曲"])} links={[]} />
      </MemoryRouter>,
    );

    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items[0].textContent).toBe("アンコール: コラボ");
    expect(within(items[1]).getByText("1")).toBeTruthy();
    expect(screen.getByText("1 曲")).toBeTruthy();
  });

  it("曲だけを数え、曲一覧の後に曲数と出典を表示する", () => {
    render(
      <MemoryRouter>
        <Setlist
          setlist={[
            { kind: "song", index: 1, section: "main", songTitle: "テスト楽曲" },
            { kind: "talk" },
          ]}
          links={[{ text: "公式", url: "https://example.com/source" }]}
        />
      </MemoryRouter>,
    );

    const list = screen.getByRole("list");
    expect(screen.getByText("テスト楽曲")).toBeTruthy();
    expect(screen.getByText("MC")).toBeTruthy();
    const count = screen.getByText("1 曲");
    const source = screen.getByRole("link", { name: "公式" });
    expect(source.getAttribute("href")).toBe("https://example.com/source");
    expect(list.compareDocumentPosition(count) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(count.compareDocumentPosition(source) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
