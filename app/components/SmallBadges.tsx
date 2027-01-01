import { clsx } from "clsx";
import { FaCrown, FaPenNib } from "react-icons/fa6";
import { GiCompactDisc, GiMicrophone } from "react-icons/gi";
import { HiUsers } from "react-icons/hi2";
import { IoDiamond } from "react-icons/io5";
import { IconType } from "react-icons/lib";
import { liveCategories, type LiveCategory } from "~/features/events/LiveCategory.ts";

interface BadgeProps {
  icon: IconType;
  text: string;
  color: string;
  large?: boolean;
}

const LightBlue = "text-blue-400";

const Nadeshiko = "text-nadeshiko-800";

const Amber = "text-amber-500";

const Violet = "text-violet-400";

const Badge: React.FC<BadgeProps> = (props: BadgeProps) => {
  const { icon: Icon, text, color, large = false } = props;

  const sizeClass = large ? "h-5 text-sm px-1.5" : "h-4 text-xs px-1";

  return (
    <div
      className={clsx(
        "box-border inline-flex items-center justify-center gap-0.5 rounded-full border bg-white",
        sizeClass,
        color,
      )}
    >
      <Icon />
      <span className="text-nowrap">{text}</span>
    </div>
  );
};

interface LiveCategoryBadgeProps {
  liveCategory: LiveCategory;
  large?: boolean;
  color?: string;
}

export const LiveCategoryBadge: React.FC<LiveCategoryBadgeProps> = (props) => {
  const { liveCategory, large, color } = props;

  const styles = {
    solo: { icon: FaCrown, color: Nadeshiko },
    hosted: { icon: FaPenNib, color: LightBlue },
    joint: { icon: HiUsers, color: Amber },
    "event-live": { icon: IoDiamond, color: Amber },
    "release-event": { icon: GiCompactDisc, color: Violet },
  } satisfies Record<LiveCategory, { icon: IconType; color: string }>;
  const style = styles[liveCategory];

  return (
    <Badge
      icon={style.icon}
      text={liveCategories[liveCategory].name}
      color={color ?? style.color}
      large={large}
    />
  );
};

interface LiveBadgeProps {
  large?: boolean;
  color?: string;
}

export const LiveBadge: React.FC<LiveBadgeProps> = (props: LiveBadgeProps) => {
  const { large, color } = props;

  return <Badge icon={GiMicrophone} text="ライブ" color={color ?? Nadeshiko} large={large} />;
};

interface TextBadgeProps {
  text: string;
}

export const TextBadge: React.FC<TextBadgeProps> = (props: TextBadgeProps) => {
  const { text } = props;

  return (
    <div className="flex h-4 items-center rounded-full bg-zinc-100 px-2 text-xs text-zinc-600">
      {text}
    </div>
  );
};
