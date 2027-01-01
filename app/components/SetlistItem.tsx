import { clsx } from "clsx";
import {
  BsChevronRight,
  BsHourglassSplit,
  BsMagic,
  BsMegaphoneFill,
  BsMicFill,
  BsSoundwave,
} from "react-icons/bs";
import { HiMusicalNote } from "react-icons/hi2";
import { Link } from "react-router";
import {
  CameraCaptureAllowedBadge,
  CoverBadge,
  FirstPerformanceBadge,
} from "~/components/IconChip.tsx";
import {
  getTakanekoMembers,
  getTakanekoParticipation,
  isTakanekoGroupPerformer,
  type Segment,
  type SongSegment,
} from "~/features/events/setlist.ts";
import { memberNameToEmoji } from "~/features/profile/memberNameToEmoji.ts";
import type { MemberId } from "~/features/profile/types.ts";
import { ALL_SONGS } from "~/features/songs/songs.ts";
import { groupBy } from "~/utils/map/groupBy.ts";
import { ThumbnailImage } from "./thumbnail-image/ThumbnailImage.tsx";

interface Props {
  part: Segment;
}

const formatCoPerformers = (song: SongSegment, members: MemberId[]): string => {
  const coPerformers = song.performers?.filter((performer) => performer.kind !== "takaneko") ?? [];
  const groups = groupBy(coPerformers, (performer) =>
    performer.kind === "artist" ? performer.name : performer.group,
  );
  const coPerformerTexts = [...groups].map(([artist, performers]) => {
    const membersStr = performers.flatMap((p) => (p.kind === "member" ? [p.name] : [])).join("、");

    if (membersStr === "") {
      return artist;
    } else {
      return `${artist} (${membersStr})`;
    }
  });

  if (song.isFeatured) {
    return [...members, `ゲスト: ${coPerformerTexts.join("、")}`].join("、");
  }
  if (song.performers?.some(isTakanekoGroupPerformer)) {
    return [...coPerformerTexts, "高嶺のなでしこ"].join("、");
  }
  if (members.length === 0) {
    return coPerformerTexts.join("、");
  }
  return [...coPerformerTexts, `高嶺のなでしこ (${members.join("、")})`].join("、");
};

export const SetlistItem: React.FC<Props> = (props: Props) => {
  const { part } = props;

  if (part.kind == "costume") {
    return null;
  }

  if (part.kind == "announce") {
    const text = part.name;
    const subtext = part.members.join("、");
    return <SimpleListItem icon="megaphone" text={text} subtext={subtext} />;
  }
  if (part.kind == "overture") {
    const text = "Overture";
    const subtext = "";
    return <SimpleListItem icon="sound" text={text} subtext={subtext} />;
  }
  if (part.kind == "talk") {
    const text = "MC";
    const subtext = "";
    return <SimpleListItem icon="mic" text={text} subtext={subtext} />;
  }
  if (part.kind == "special") {
    const text = part.title ?? "企画";
    const subtext = part.costumeNames?.join("、") || "衣装不明";
    return <SimpleListItem icon="special" text={text} subtext={subtext} />;
  }
  if (part.kind == "interlude") {
    const text = part.description ?? "幕間";
    const subtext = part.description != undefined ? "幕間" : "";
    return <SimpleListItem icon="interlude" text={text} subtext={subtext} />;
  }
  if (part.kind == "section-heading") {
    return <SectionListItem text={part.title} />;
  }

  const n = `${part.index + 1}`;
  const name = part.songTitle;
  const { performanceType, originalArtist } = part;
  const participation = getTakanekoParticipation(part);
  const members = getTakanekoMembers(part) ?? [];
  const unitMembers = participation === "solo" ? members : [];
  const performerText = participation === "solo" ? "" : formatCoPerformers(part, members);
  const showCostume = participation !== "absent";
  const costume = part.costumeNames?.join("、") || "衣装不明";
  const track = ALL_SONGS.find((song) => song.name === name);
  const slug = track?.slug;
  const img = track?.coverArt;

  const PerformanceTypeLabels = {
    cover: "Cover",
    collaboration: "コラボ",
    "song-exchange": "楽曲交換",
  } as const;

  const component = (
    <div className={clsx("group flex items-stretch gap-3 hover:bg-zinc-100")}>
      <div className="flex-none py-2">
        <div className="flex h-15 w-6 items-center justify-end text-right text-lg font-semibold text-zinc-500">
          <p className="shrink-0">{n}</p>
        </div>
      </div>
      <div className="flex-none py-2">
        <div className="relative flex items-center justify-center overflow-hidden rounded-lg shadow">
          {img ? (
            <ThumbnailImage
              className="size-15 bg-gray-100 object-cover text-xs text-zinc-500"
              src={img}
              alt={name}
            />
          ) : (
            <div
              className={clsx(
                "flex size-15 items-center justify-center",
                slug && "bg-nadeshiko-200 text-nadeshiko-600",
                !slug && "bg-zinc-100 text-zinc-500",
              )}
            >
              <HiMusicalNote className="size-[40%] flex-none" />
            </div>
          )}
          {performanceType && (
            <div className="absolute inset-x-0 bottom-0 bg-black/30 px-1 text-center text-xs leading-tight text-white backdrop-blur-[1px]">
              {PerformanceTypeLabels[performanceType]}
            </div>
          )}
        </div>
      </div>
      <div className="w-full min-w-0 flex-1 space-y-1 self-center py-2">
        <p className={clsx("line-clamp-1 leading-tight", slug && "text-nadeshiko-900")}>{name}</p>
        {performerText && <p className="text-xs leading-tight text-zinc-700">{performerText}</p>}
        {unitMembers.length > 0 && (
          <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-xs leading-none text-zinc-700">
            {unitMembers.map((member, index) => (
              <span key={index} className="max-w-full">
                <span aria-hidden="true">{memberNameToEmoji(member)}</span> {member}
              </span>
            ))}
          </div>
        )}
        {showCostume && (
          <p className="line-clamp-1 text-xs leading-tight text-zinc-400">{costume}</p>
        )}
        {part.isFirstPerformance || part.isCameraCaptureAllowed || originalArtist ? (
          <div className="flex flex-wrap items-center gap-1">
            {part.isFirstPerformance && <FirstPerformanceBadge />}
            {part.isCameraCaptureAllowed && <CameraCaptureAllowedBadge />}
            {originalArtist && <CoverBadge originalArtist={originalArtist} />}
          </div>
        ) : null}
      </div>
      {slug && (
        <div className="flex flex-none items-center justify-center">
          <div className="flex items-center rounded-full px-1 text-zinc-500">
            <BsChevronRight className="size-4" />
          </div>
        </div>
      )}
    </div>
  );

  if (slug == undefined) {
    return <li>{component}</li>;
  }

  return (
    <li>
      <Link className="block" to={`/songs/${slug}`}>
        {component}
      </Link>
    </li>
  );
};

interface SectionListItemProps {
  text: string;
}

const SectionListItem: React.FC<SectionListItemProps> = (props: SectionListItemProps) => {
  const { text } = props;

  return (
    <li>
      <div className="group flex h-14 items-end py-2">
        <p className="line-clamp-1 font-semibold">{text}</p>
      </div>
    </li>
  );
};

interface SimpleListItemProps {
  icon?: "mic" | "megaphone" | "sound" | "special" | "interlude" | undefined;
  text: string;
  subtext: string;
}

const SimpleListItem: React.FC<SimpleListItemProps> = (props: SimpleListItemProps) => {
  const { icon, text, subtext } = props;

  const iconMap = {
    mic: BsMicFill,
    megaphone: BsMegaphoneFill,
    sound: BsSoundwave,
    special: BsMagic,
    interlude: BsHourglassSplit,
  } as const;
  const Icon = icon ? iconMap[icon] : null;

  return (
    <li>
      <div className={clsx("group flex items-center justify-stretch gap-3 ps-10")}>
        <div className="flex-none">
          <div className="flex items-center justify-center overflow-hidden">
            <div className={clsx("flex h-13 w-15 items-center justify-center px-3")}>
              {Icon && <Icon className="h-5 w-5 flex-none text-zinc-400" />}
            </div>
          </div>
        </div>
        <div className="w-full min-w-0 flex-1 py-2">
          <p className={clsx("line-clamp-1 text-zinc-700")}>{text}</p>
          <p className="line-clamp-1 text-xs text-zinc-400">{subtext}</p>
        </div>
      </div>
    </li>
  );
};
