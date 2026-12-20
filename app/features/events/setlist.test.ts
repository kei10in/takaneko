import { describe, expect, it } from "vitest";
import { GroupIdEnum } from "../profile/types.ts";
import { formatSetlist, parseSetlist, Segment } from "./setlist.ts";

describe("parseSetlist", () => {
  it("parses a simple stage plan with songs and MCs", () => {
    const input = ["Song A", "MC", "Song B", "アンコール", "Song C"];
    const result = parseSetlist(input);
    expect(result).toMatchObject([
      { kind: "song", section: "main", index: 0, songTitle: "Song A" },
      { kind: "talk" },
      { kind: "song", section: "main", index: 1, songTitle: "Song B" },
      { kind: "section-heading", title: "アンコール" },
      { kind: "song", section: "encore", index: 0, songTitle: "Song C" },
    ]);
  });

  it("parses costume changes and tracks multiple costume names", () => {
    const input = ["衣装: Red Dress, Blue Dress", "MC", "Song X", "企画: Game", "Song Y"];
    const result = parseSetlist(input);
    expect(result).toMatchObject([
      { kind: "costume", costumeNames: ["Red Dress", "Blue Dress"] },
      { kind: "talk", costumeNames: ["Red Dress", "Blue Dress"] },
      {
        kind: "song",
        section: "main",
        index: 0,
        songTitle: "Song X",
        costumeNames: ["Red Dress", "Blue Dress"],
      },
      { kind: "special", title: "Game", costumeNames: ["Red Dress", "Blue Dress"] },
      {
        kind: "song",
        section: "main",
        index: 1,
        songTitle: "Song Y",
        costumeNames: ["Red Dress", "Blue Dress"],
      },
    ]);
  });

  it.each(["main", "encore"])(
    "セクションの見出しで %s の曲番をリセットし、衣装を引き継ぐ",
    (section) => {
      const input = [
        "衣装: アンチファン衣装",
        ...(section == "encore" ? ["アンコール"] : []),
        "Song A",
        "  セクション: 映画: ゾンビフェス  ",
        "Song B",
      ];

      expect(parseSetlist(input).slice(-3)).toMatchObject([
        {
          kind: "song",
          section,
          index: 0,
          songTitle: "Song A",
          costumeNames: ["アンチファン衣装"],
        },
        { kind: "section-heading", title: "映画: ゾンビフェス" },
        {
          kind: "song",
          section,
          index: 0,
          songTitle: "Song B",
          costumeNames: ["アンチファン衣装"],
        },
      ]);
    },
  );

  it("セクションの先頭にあるタグを順に読み取り、見出しの途中の角括弧を残す", () => {
    const setlist = parseSetlist([
      "  セクション: [コラボ] [出演: グループA]  スペシャルパート [昼]  ",
      "セクション: 高嶺のなでしこ",
    ]);

    expect(setlist).toEqual([
      {
        kind: "section-heading",
        title: "スペシャルパート [昼]",
        tags: ["コラボ", "出演: グループA"],
      },
      { kind: "section-heading", title: "高嶺のなでしこ" },
    ]);
  });

  it("parses MC with colon and encore in English", () => {
    const input = ["MC: intro", "encore", "Song D"];
    const result = parseSetlist(input);
    expect(result).toMatchObject([
      { kind: "talk" },
      { kind: "section-heading", title: "アンコール" },
      { kind: "song", section: "encore", index: 0, songTitle: "Song D" },
    ]);
  });

  it.each([
    ["アンコール: コラボ", "アンコール: コラボ"],
    ["Encore: コラボ", "アンコール: コラボ"],
    ["アンコール:", "アンコール"],
    ["eNcOrE:   ", "アンコール"],
  ])("%s をアンコールの見出しとして読み取る", (input, title) => {
    expect(parseSetlist(["Song A", input, "Song B", "Song C"])).toMatchObject([
      { kind: "song", section: "main", index: 0, songTitle: "Song A" },
      { kind: "section-heading", title },
      { kind: "song", section: "encore", index: 0, songTitle: "Song B" },
      { kind: "song", section: "encore", index: 1, songTitle: "Song C" },
    ]);
  });

  it("セクションの見出しがアンコールという名前でも本編を継続する", () => {
    expect(parseSetlist(["Song A", "セクション: アンコール", "Song B"])).toMatchObject([
      { kind: "song", section: "main", index: 0, songTitle: "Song A" },
      { kind: "section-heading", title: "アンコール" },
      { kind: "song", section: "main", index: 0, songTitle: "Song B" },
    ]);
  });

  it("parse announcement with members", () => {
    const input = ["影ナレ: 葉月紗蘭、東山恵里沙", "Song E"];
    const result = parseSetlist(input);
    expect(result).toMatchObject([
      {
        kind: "announce",
        name: "影ナレ",
        members: ["葉月紗蘭", "東山恵里沙"],
      },
      { kind: "song", section: "main", index: 0, songTitle: "Song E" },
    ]);
  });

  it.each(["[初披露]Song F", "[初披露] Song F", "  [初披露]  Song F  "])(
    "%s を初披露の曲として読み取る",
    (input) => {
      expect(parseSetlist([input])).toMatchObject([
        {
          kind: "song",
          section: "main",
          index: 0,
          songTitle: "Song F",
          isFirstPerformance: true,
        },
      ]);
    },
  );

  it.each([
    " [初披露] [Cover: Original Artist] Song F (葉月紗蘭、東山恵里沙)",
    "[カバー: Original Artist][初披露]Song F (葉月紗蘭、東山恵里沙)",
    "[タグ1][初披露][タグ2: 補足][Cover: Original Artist]Song F (葉月紗蘭、東山恵里沙)",
  ])("%s から初披露、カバー、歌唱メンバーを読み取る", (input) => {
    const result = parseSetlist([input]);
    expect(result).toMatchObject([
      {
        kind: "song",
        section: "main",
        index: 0,
        songTitle: "Song F",
        isFirstPerformance: true,
        performanceType: "cover",
        originalArtist: "Original Artist",
        performers: [
          { kind: "takaneko", member: "葉月紗蘭" },
          { kind: "takaneko", member: "東山恵里沙" },
        ],
      },
    ]);
  });

  it("曲名の後ろに出演者名がなければ出演者指定を省略する", () => {
    expect(parseSetlist(["Song A ()", "Song B"])).toMatchObject([
      { kind: "song", songTitle: "Song A", performers: undefined },
      { kind: "song", songTitle: "Song B", performers: undefined },
    ]);
  });

  it("末尾の括弧から所属グループ付きの個人とたかねこのメンバーを読み取る", () => {
    const result = parseSetlist([
      "[コラボ: 藤田ことね]世界一可愛い私 (ハコニワリリィ: Kotoha; 可憐なアイボリー: 一ノ瀬直緒、橘美空、波左間美晴; 城月菜央、涼海すう、松本ももな)",
    ]);

    expect(result).toMatchObject([
      {
        kind: "song",
        songTitle: "世界一可愛い私",
        performanceType: "collaboration",
        originalArtist: "藤田ことね",
        performers: [
          { kind: "member", name: "Kotoha", group: "ハコニワリリィ" },
          { kind: "member", name: "一ノ瀬直緒", group: "可憐なアイボリー" },
          { kind: "member", name: "橘美空", group: "可憐なアイボリー" },
          { kind: "member", name: "波左間美晴", group: "可憐なアイボリー" },
          { kind: "takaneko", member: "城月菜央" },
          { kind: "takaneko", member: "涼海すう" },
          { kind: "takaneko", member: "松本ももな" },
        ],
      },
    ]);
  });

  it("引用符で囲んだグループ名の括弧やセミコロンを維持する", () => {
    expect(
      parseSetlist(['Song A (高嶺のなでしこ、"ILY:1"; "Group (2); Unit、Team": Alice、Bob)']),
    ).toMatchObject([
      {
        songTitle: "Song A",
        performers: [
          { kind: "takaneko" },
          { kind: "artist", name: "ILY:1" },
          { kind: "member", name: "Alice", group: "Group (2); Unit、Team" },
          { kind: "member", name: "Bob", group: "Group (2); Unit、Team" },
        ],
      },
    ]);
  });

  it("出演者名に含まれるスラッシュを区切りとして扱わない", () => {
    expect(parseSetlist(["Song A (Artist A / Artist B; 葉月紗蘭)"])).toMatchObject([
      {
        songTitle: "Song A",
        performers: [
          { kind: "artist", name: "Artist A / Artist B" },
          { kind: "takaneko", member: "葉月紗蘭" },
        ],
      },
    ]);
  });

  it("引用符で囲んだ曲名の括弧は出演者指定として扱わない", () => {
    expect(
      parseSetlist(['"メドレー (曲 A / 曲 B)"', '"Song A: Live (Mix)" (橋本桃呼)']),
    ).toMatchObject([
      { kind: "song", songTitle: "メドレー (曲 A / 曲 B)", performers: undefined },
      {
        kind: "song",
        songTitle: "Song A: Live (Mix)",
        performers: [{ kind: "takaneko", member: "橋本桃呼" }],
      },
    ]);
  });

  it.each(["Song A: 橋本桃呼", "[コラボ]Song A:TEAM SHACHI (大黒柚姫)"])(
    "従来の出演者記法 %s を拒否する",
    (input) => {
      expect(() => parseSetlist([input])).toThrow("Invalid setlist song");
    },
  );

  it("二重引用符で囲んだかっこ付きのグループ名を読み取る", () => {
    expect(parseSetlist(['可愛くてごめん ("アップアップガールズ (2)")'])).toMatchObject([
      {
        kind: "song",
        songTitle: "可愛くてごめん",
        performers: [{ kind: "artist", name: "アップアップガールズ (2)" }],
      },
    ]);
  });

  it("二重引用符の外側で所属メンバーと共演者を読み取る", () => {
    expect(
      parseSetlist(['Song A (橋本桃呼; "Group (2), Unit、Team": Alice、Bob; TEAM SHACHI)']),
    ).toMatchObject([
      {
        performers: [
          { kind: "takaneko", member: "橋本桃呼" },
          { kind: "member", name: "Alice", group: "Group (2), Unit、Team" },
          { kind: "member", name: "Bob", group: "Group (2), Unit、Team" },
          { kind: "artist", name: "TEAM SHACHI" },
        ],
      },
    ]);
  });

  it("二重引用符が閉じていない出演者指定を省略する", () => {
    const input = 'Song A (橋本桃呼、"Group, TEAM SHACHI)';
    expect(parseSetlist([input])).toMatchObject([
      { kind: "song", songTitle: input, performers: undefined },
    ]);
  });

  it.each(GroupIdEnum.options)("単独でも共演でも %s をたかねこ全体として読み取る", (groupId) => {
    expect(parseSetlist([`Song A (${groupId})`, `Song B (${groupId}、TEAM SHACHI)`])).toMatchObject(
      [
        { performers: [{ kind: "takaneko" }] },
        { performers: [{ kind: "takaneko" }, { kind: "artist", name: "TEAM SHACHI" }] },
      ],
    );
  });

  it.each(["feat", "Feat"])("[%s] の曲で指定された出演者だけを読み取る", (tag) => {
    expect(parseSetlist([`[${tag}] Song A (Guest Artist)`])).toMatchObject([
      {
        kind: "song",
        songTitle: "Song A",
        isFeatured: true,
        performanceType: undefined,
        originalArtist: undefined,
        performers: [{ kind: "artist", name: "Guest Artist" }],
      },
    ]);
  });

  it.each([
    "[feat][Cover: Original Artist]",
    "[カバー: Original Artist] [Feat]",
    "[Cover: Original Artist][feat: Guest Artist]",
  ])("%s の曲でカバーとゲスト共演を読み取る", (tags) => {
    expect(parseSetlist([`${tags} Song A (高嶺のなでしこ、Guest Artist)`])).toMatchObject([
      {
        kind: "song",
        songTitle: "Song A",
        isFeatured: true,
        performanceType: "cover",
        originalArtist: "Original Artist",
        performers: [{ kind: "takaneko" }, { kind: "artist", name: "Guest Artist" }],
      },
    ]);
  });

  it("かっこのない出演者名からたかねこのメンバーと他のアーティストを読み取る", () => {
    const result = parseSetlist([
      " [Cover: Original Artist] Song F (Live) (TEAM SHACHI, すう、涼海すう) ",
    ]);

    expect(result).toMatchObject([
      {
        kind: "song",
        songTitle: "Song F (Live)",
        performanceType: "cover",
        originalArtist: "Original Artist",
        performers: [
          { kind: "artist", name: "TEAM SHACHI" },
          { kind: "artist", name: "すう" },
          { kind: "takaneko", member: "涼海すう" },
        ],
      },
    ]);
  });

  it("曲名の前にある未対応のタグを読み飛ばし、曲名の途中にある角括弧を保持する", () => {
    expect(parseSetlist(["[タグ1][タグ2]Song F [Cover]"])).toMatchObject([
      { kind: "song", section: "main", index: 0, songTitle: "Song F [Cover]" },
    ]);
  });

  it("曲名の後ろの角括弧を曲名の一部として保持する", () => {
    expect(parseSetlist(["Song A [TEAM SHACHI]"])).toMatchObject([
      { kind: "song", songTitle: "Song A [TEAM SHACHI]", performers: undefined },
    ]);
  });

  it("曲名の前に撮影可能タグがある曲だけ撮影可能として扱う", () => {
    const setlist = [
      "[撮影可能]Song A",
      "Song B",
      "  [初披露] [撮影可能] [Cover: Original Artist] Song C (葉月紗蘭)",
      "Song D [撮影可能]",
    ];

    const result = parseSetlist(setlist);

    expect(result).toMatchObject([
      {
        kind: "song",
        section: "main",
        index: 0,
        songTitle: "Song A",
        isCameraCaptureAllowed: true,
      },
      { kind: "song", section: "main", index: 1, songTitle: "Song B" },
      {
        kind: "song",
        section: "main",
        index: 2,
        songTitle: "Song C",
        isFirstPerformance: true,
        isCameraCaptureAllowed: true,
        performanceType: "cover",
        originalArtist: "Original Artist",
        performers: [{ kind: "takaneko", member: "葉月紗蘭" }],
      },
      { kind: "song", section: "main", index: 3, songTitle: "Song D [撮影可能]" },
    ]);
    const songs = result.filter((segment) => segment.kind == "song");
    expect([false, undefined]).toContain(songs[1]?.isCameraCaptureAllowed);
    expect([false, undefined]).toContain(songs[3]?.isCameraCaptureAllowed);
  });

  it("カバー曲の曲名に含まれる括弧を保持する", () => {
    const result = parseSetlist(['[Cover: Original Artist]"Song F (Live)"']);
    expect(result).toMatchObject([
      {
        kind: "song",
        section: "main",
        index: 0,
        songTitle: "Song F (Live)",
        originalArtist: "Original Artist",
        performanceType: "cover",
      },
    ]);
  });

  it.each(["[Cover]Song F", "  [カバー]  Song F  "])("%s をカバー曲として読み取る", (input) => {
    const result = parseSetlist([input]);
    expect(result).toMatchObject([
      {
        kind: "song",
        section: "main",
        index: 0,
        songTitle: "Song F",
        performanceType: "cover",
      },
    ]);
  });

  it.each([
    ["[コラボ]", "collaboration", undefined],
    ["[コラボ:  Original: Artist  ]", "collaboration", "Original: Artist"],
    ["[楽曲交換]", "song-exchange", undefined],
    ["[楽曲交換: Original Artist]", "song-exchange", "Original Artist"],
    ["[Cover: Cover Artist][コラボ]", "collaboration", undefined],
    ["[コラボ: Collaborator][楽曲交換: Exchange Artist]", "song-exchange", "Exchange Artist"],
  ])("%s から演出タイプと原曲アーティストを読み取る", (tags, performanceType, originalArtist) => {
    expect(parseSetlist([`${tags} Song F`])).toMatchObject([
      { kind: "song", songTitle: "Song F", performanceType, originalArtist },
    ]);
  });

  it("同じ演出タイプでは、原曲アーティストが書かれた最後のタグを使う", () => {
    const result = parseSetlist(["[Cover: First Artist][カバー: Second Artist][Cover] Song F"]);

    expect(result).toMatchObject([
      {
        kind: "song",
        songTitle: "Song F",
        performanceType: "cover",
        originalArtist: "Second Artist",
      },
    ]);
  });
});

describe("Segment", () => {
  it("保存されたセクションを読み込むときにタグを維持する", () => {
    const section = { kind: "section-heading", title: "スペシャルパート", tags: ["コラボ"] };
    expect(Segment.parse(section)).toEqual(section);
  });

  it.each(["collaboration", "song-exchange", "cover"])(
    "曲の演出タイプに %s を記録できる",
    (performanceType) => {
      const song = {
        kind: "song",
        section: "main",
        index: 0,
        songTitle: "Song A",
        performanceType,
      };

      expect(Segment.parse(song)).toEqual(song);
    },
  );

  it.each([
    { performanceType: "featured" },
    { performanceType: "without-takaneko" },
    { performanceType: ["collaboration", "cover"] },
  ])("曲の演出タイプに $performanceType を指定できない", ({ performanceType }) => {
    const result = Segment.safeParse({
      kind: "song",
      section: "main",
      index: 0,
      songTitle: "Song A",
      performanceType,
    });

    expect(result.success).toBe(false);
  });

  it("保存されたカバー曲のゲスト共演フラグを維持する", () => {
    const song = {
      kind: "song",
      section: "main",
      index: 0,
      songTitle: "Song A",
      performanceType: "cover",
      isFeatured: true,
    };

    expect(Segment.parse(song)).toEqual(song);
  });

  it("曲の撮影可能フラグを読み取れる", () => {
    const song = {
      kind: "song",
      section: "main",
      index: 0,
      songTitle: "Song A",
      isCameraCaptureAllowed: true,
    };

    expect(Segment.parse(song)).toEqual(song);
  });

  it("曲の出演者一覧にアーティスト名義、所属グループ付きの個人、たかねこを記録できる", () => {
    const song = {
      kind: "song",
      section: "main",
      index: 0,
      songTitle: "Song A",
      performers: [
        { kind: "artist", name: "TEAM SHACHI" },
        { kind: "member", name: "Hanon", group: "ハコニワリリィ" },
        { kind: "artist", name: "Kotoha" },
        { kind: "takaneko" },
        { kind: "takaneko", member: "葉月紗蘭" },
      ],
    };

    expect(Segment.parse(song)).toEqual(song);
  });

  it("グループメンバーの出演を記録する場合は所属グループを必須とする", () => {
    const result = Segment.safeParse({
      kind: "song",
      section: "main",
      index: 0,
      songTitle: "Song A",
      performers: [{ kind: "member", name: "Hanon" }],
    });

    expect(result.success).toBe(false);
  });

  it("曲に出演者を明示する場合は空の一覧を受け付けない", () => {
    const result = Segment.safeParse({
      kind: "song",
      section: "main",
      index: 0,
      songTitle: "Song A",
      performers: [],
    });

    expect(result.success).toBe(false);
  });
});

describe("formatSetlist", () => {
  it("タイトル付きのアンコールは接頭辞を含めてコピーする", () => {
    const setlist = parseSetlist(["アンコール: コラボ", "Song A"]);
    expect(formatSetlist(setlist, { copyWithMC: false, copyWithOrder: true })).toBe(
      "(アンコール: コラボ)\nEN1 Song A",
    );
  });

  it.each([
    {
      copyWithOrder: false,
      expected: "Song A\n(スペシャルパート)\nSong B\n(アンコール)\nSong C",
    },
    {
      copyWithOrder: true,
      expected: "M1 Song A\n(スペシャルパート)\nM1 Song B\n(アンコール)\nEN1 Song C",
    },
  ])("セクションの見出しを含めてコピーする: 曲番 $copyWithOrder", ({ copyWithOrder, expected }) => {
    const setlist = parseSetlist([
      "Song A",
      "セクション: スペシャルパート",
      "Song B",
      "アンコール",
      "Song C",
    ]);

    expect(formatSetlist(setlist, { copyWithMC: false, copyWithOrder })).toBe(expected);
  });
});
