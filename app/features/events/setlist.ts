import { z } from "zod/v4";
import { parseMemberName } from "../profile/parseMemberName.ts";
import { isGroupId, isMemberId, type MemberId, MemberIdEnum } from "../profile/types.ts";

const Performer = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("takaneko"), member: MemberIdEnum.optional() }),
  z.object({ kind: z.literal("artist"), name: z.string() }),
  z.object({ kind: z.literal("member"), name: z.string(), group: z.string() }),
]);
type Performer = z.infer<typeof Performer>;

export const Segment = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("talk"),
    costumeNames: z.array(z.string()).optional(),
  }),
  z.object({
    kind: z.literal("announce"),
    name: z.string(),
    members: z.array(MemberIdEnum),
  }),
  z.object({
    kind: z.literal("overture"),
  }),
  z.object({
    kind: z.literal("song"),
    index: z.number(),
    section: z.enum(["main", "encore"]),
    songTitle: z.string(),
    costumeNames: z.array(z.string()).optional(),
    performers: z.array(Performer).min(1).optional(),
    isFirstPerformance: z.boolean().optional(),
    isCameraCaptureAllowed: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    performanceType: z.enum(["collaboration", "song-exchange", "cover"]).optional(),
    originalArtist: z.string().optional(),
  }),
  z.object({
    kind: z.literal("section-heading"),
    title: z.string(),
    tags: z.array(z.string()).optional(),
  }),
  z.object({
    kind: z.literal("special"),
    title: z.string().optional(),
    costumeNames: z.array(z.string()).optional(),
  }),
  z.object({
    kind: z.literal("costume"),
    costumeNames: z.array(z.string()),
  }),
  z.object({
    kind: z.literal("interlude"),
    description: z.string().optional(),
  }),
]);

export type Segment = z.infer<typeof Segment>;
export type SongSegment = Extract<Segment, { kind: "song" }>;

/**
 * 高嶺のなでしこのレパートリー楽曲の披露かを判定します。
 * コラボ、楽曲交換、カバーのタグが付いた披露は対象外です。
 */
export const isTakanekoRepertoirePerformance = (song: SongSegment): boolean => {
  return song.performanceType == undefined;
};

export const isTakanekoGroupPerformer = (performer: Performer): boolean =>
  performer.kind === "takaneko" && performer.member === undefined;

const isTakanekoPerformer = (performer: Performer): boolean => performer.kind === "takaneko";

export const getTakanekoParticipation = (
  song: SongSegment,
): "solo" | "collaboration" | "absent" => {
  const performers = song.performers ?? [];
  if (performers.every(isTakanekoPerformer)) {
    return "solo";
  }
  return performers.some(isTakanekoPerformer) ? "collaboration" : "absent";
};

export const getTakanekoMembers = (song: SongSegment): MemberId[] | undefined => {
  const members = song.performers?.flatMap((performer) =>
    performer.kind === "takaneko" && performer.member !== undefined ? [performer.member] : [],
  );
  return members?.length ? members : undefined;
};

export const hasCameraCaptureAllowedSong = (setlist: Segment[]): boolean =>
  setlist.some((segment) => segment.kind == "song" && segment.isCameraCaptureAllowed);

interface ParsingState {
  section: "main" | "encore";
  costumeNames?: string[] | undefined;
  defaultPerformer: Performer | undefined;
  index: number;
}

export const parseSetlist = (startPlan: string[]): Segment[] => {
  const { result } = startPlan.reduce(
    (acc: { state: ParsingState; result: Segment[] }, part: string) => {
      const { nextState, segment } = parseSegment(part, acc.state);
      return {
        state: nextState,
        result: [...acc.result, segment],
      };
    },
    {
      state: { section: "main", defaultPerformer: undefined, index: 0 },
      result: [],
    },
  );

  return result;
};

const parseSegment = (
  part: string,
  state: ParsingState,
): { nextState: ParsingState; segment: Segment } => {
  const p = part.trim();

  if (p.startsWith("影ナレ:")) {
    const names = p
      .slice(4)
      .trim()
      .split("、")
      .flatMap((x) => x.split(","))
      .map(parseSetlistMember);

    return {
      nextState: state,
      segment: { kind: "announce", name: "影ナレ", members: names },
    };
  }

  if (p.toLowerCase() == "mc" || p.toLowerCase().startsWith("mc:")) {
    return { nextState: state, segment: { kind: "talk", costumeNames: state.costumeNames } };
  }

  const encore = /^(?:アンコール|encore)(?::(.*))?$/iu.exec(p);
  if (encore) {
    const subtitle = encore[1]?.trim();
    return {
      nextState: { ...state, section: "encore", index: 0, defaultPerformer: undefined },
      segment: {
        kind: "section-heading",
        title: subtitle ? `アンコール: ${subtitle}` : "アンコール",
      },
    };
  }

  if (p.startsWith("セクション:")) {
    const { title, lineup } = splitTrailingLineup(p);
    const { tags, rest } = parseLeadingTags(title.slice("セクション:".length));
    const [defaultPerformer, extraPerformer] =
      lineup === undefined ? [] : (parsePerformerList(lineup) ?? []);
    if (extraPerformer !== undefined) {
      throw new Error(`Invalid setlist section: ${p}. Specify at most one default performer.`);
    }

    return {
      nextState: {
        ...state,
        index: 0,
        defaultPerformer,
      },
      segment: {
        kind: "section-heading",
        title: rest.trim(),
        tags: tags.length ? tags : undefined,
      },
    };
  }

  if (p.startsWith("衣装:")) {
    const costumeNames = p
      .slice(3)
      .trim()
      .split(",")
      .map((costumeName) => costumeName.trim());
    return { nextState: { ...state, costumeNames }, segment: { kind: "costume", costumeNames } };
  }

  if (p == "企画" || p.startsWith("企画:")) {
    const segmentTitle = p.startsWith("企画:") ? p.slice(3).trim() : undefined;
    return {
      nextState: state,
      segment: { kind: "special", title: segmentTitle, costumeNames: state.costumeNames },
    };
  }

  if (p.toLowerCase().startsWith("overture")) {
    return { nextState: state, segment: { kind: "overture" } };
  }

  if (p.startsWith("幕間") || p.toLowerCase().startsWith("interlude")) {
    const description = p.split(":")[1]?.trim() || undefined;
    return { nextState: state, segment: { kind: "interlude", description } };
  }

  return parseSongSegment(part, state);
};

const parseLeadingTags = (part: string): { tags: string[]; rest: string } => {
  // y フラグで、タイトルの途中にある角括弧への読み飛ばしを防ぐ。
  const matches = [...part.matchAll(/\s*\[([^\][\r\n]*)\]/guy)];
  const lastTag = matches.at(-1);
  const restStart = lastTag ? lastTag.index + lastTag[0].length : 0;

  return { tags: matches.map((match) => match[1]), rest: part.slice(restStart) };
};

const parseSetlistMember = (name: string): MemberId => {
  const member = parseMemberName(name);
  if (member === undefined) {
    throw new Error(`Invalid member name: ${name}`);
  }
  return member;
};

const parseGroupMembers = (group: string, members: string): Performer[] => {
  const names = members
    .split(/[,、]/u)
    .map((name) => name.trim())
    .filter(Boolean);
  if (isGroupId(group)) {
    return names.map((name) => ({ kind: "takaneko", member: parseSetlistMember(name) }));
  }
  return names.map((name) => ({ kind: "member", name, group }));
};

const parseCommaSeparatedPerformers = (lineup: string): Performer[] | undefined => {
  // 二重引用符内のかっこや区切り文字はグループ名に含める。
  const entries = [...lineup.matchAll(/(?:\s*"([^"]+)"|([^"(),、]+))\s*(?:[,、]|$)/guy)];
  const lastEntry = entries.at(-1);
  if (!lastEntry || lastEntry.index + lastEntry[0].length !== lineup.length) {
    return undefined;
  }

  const performers = entries.flatMap<Performer>(([, quotedName, unquotedName]) => {
    const name = (quotedName ?? unquotedName).trim();
    if (!name) {
      return [];
    }

    if (isGroupId(name)) {
      return [{ kind: "takaneko" }];
    }

    return [isMemberId(name) ? { kind: "takaneko", member: name } : { kind: "artist", name }];
  });

  return performers.length ? performers : undefined;
};

const parsePerformerList = (lineup: string): Performer[] | undefined => {
  // 引用符で囲まれたアーティスト名やグループ名に含まれるセミコロンは残す。
  const entries = lineup.matchAll(/(?:"[^"]*"|[^";])+/gu);
  const performers = [...entries].flatMap(([entry]) => {
    const section = entry.trim();
    const group = /^(?:"([^"]+)"|([^:",、]+?))\s*:\s*(.*)$/u.exec(section);
    if (group) {
      const [, quotedName, name, members] = group;
      return parseGroupMembers((quotedName ?? name).trim(), members);
    }
    return parseCommaSeparatedPerformers(section) ?? [];
  });
  return performers.length ? performers : undefined;
};

const splitTrailingLineup = (text: string) => {
  const match = /\s+\(((?:"[^"]*"|[^"()])*)\)$/u.exec(text);
  return match === null
    ? { title: text, lineup: undefined }
    : { title: text.slice(0, match.index), lineup: match[1] };
};

const parseSongTitleAndPerformers = (
  song: string,
): Pick<SongSegment, "songTitle" | "performers"> => {
  const { title, lineup } = splitTrailingLineup(song);
  const quotedTitle = /^"([^"]+)"$/u.exec(title)?.[1];
  if (quotedTitle !== undefined || (lineup !== undefined && /^[^:"]+$/u.test(title))) {
    return {
      songTitle: (quotedTitle ?? title).trim(),
      performers: lineup === undefined ? undefined : parsePerformerList(lineup),
    };
  }

  if (song.includes(":")) {
    throw new Error(
      `Invalid setlist song: ${song}. Use "Song (Performers)" and quote titles containing a colon.`,
    );
  }
  return { songTitle: song, performers: undefined };
};

const performanceTypesByTagName = new Map<string, NonNullable<SongSegment["performanceType"]>>([
  ["Cover", "cover"],
  ["カバー", "cover"],
  ["コラボ", "collaboration"],
  ["楽曲交換", "song-exchange"],
]);

const interpretSongTags = (tags: string[]) => {
  const performanceTags = tags.flatMap((tag) => {
    const [name, ...artistParts] = tag.split(":");
    const performanceType = performanceTypesByTagName.get(name);
    return performanceType === undefined
      ? []
      : [{ performanceType, originalArtist: artistParts.join(":").trim() || undefined }];
  });
  const performanceType = performanceTags.at(-1)?.performanceType;
  const originalArtist = performanceTags.findLast(
    (tag) => tag.performanceType === performanceType && tag.originalArtist,
  )?.originalArtist;

  return {
    isFirstPerformance: tags.includes("初披露") ? true : undefined,
    isCameraCaptureAllowed: tags.includes("撮影可能"),
    isFeatured: tags.some((tag) => /^(?:feat|Feat)(?::|$)/u.test(tag)) ? true : undefined,
    performanceType,
    originalArtist,
  };
};

const parseSongSegment = (
  part: string,
  state: ParsingState,
): { nextState: ParsingState; segment: Segment } => {
  const { tags, rest: song } = parseLeadingTags(part);
  const { songTitle, performers } = parseSongTitleAndPerformers(song.trim());
  const { defaultPerformer } = state;
  const inheritedPerformers =
    defaultPerformer === undefined || isTakanekoGroupPerformer(defaultPerformer)
      ? undefined
      : [defaultPerformer];

  return {
    nextState: { ...state, index: state.index + 1 },
    segment: {
      kind: "song",
      section: state.section,
      costumeNames: state.costumeNames,
      index: state.index,
      songTitle,
      performers: performers ?? inheritedPerformers,
      ...interpretSongTags(tags),
    },
  };
};

export const formatSetlist = (
  setlist: Segment[],
  option?: { copyWithMC: boolean; copyWithOrder: boolean },
) => {
  const { copyWithMC = false, copyWithOrder = false } = option ?? {};

  const items: string[] = [];

  setlist.forEach((segment) => {
    switch (segment.kind) {
      case "talk":
        if (copyWithMC && items[items.length - 1] !== "MC") {
          items.push("MC");
        }
        break;
      case "song":
        if (copyWithOrder) {
          const mark = segment.section == "main" ? "M" : "EN";
          const order = `${segment.index + 1}`;
          items.push(`${mark}${order} ${segment.songTitle}`);
        } else {
          items.push(segment.songTitle);
        }
        break;
      case "section-heading":
        items.push(`(${segment.title})`);
        break;
      case "announce":
      case "overture":
      case "special":
      case "costume":
      case "interlude":
      default:
        break;
    }
  });

  return items.join("\n");
};
