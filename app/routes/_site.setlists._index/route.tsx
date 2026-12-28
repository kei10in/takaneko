import { Checkbox } from "@base-ui/react/checkbox";
import { Drawer } from "@base-ui/react/drawer";
import { clsx } from "clsx";
import { useDeferredValue, useMemo, useState } from "react";
import {
  HiAdjustmentsHorizontal,
  HiChevronRight,
  HiMagnifyingGlass,
  HiOutlineCalendarDays,
  HiXMark,
} from "react-icons/hi2";
import { Link, MetaFunction, ShouldRevalidateFunctionArgs, useLoaderData } from "react-router";
import { cloudflareContext } from "~/cloudflare-context.ts";
import { CheckboxFilter } from "~/components/CheckboxFilter.tsx";
import { dialogBackdropStyle, pageBox } from "~/components/styles.ts";
import { XMarkButton } from "~/components/XMarkButton.tsx";
import { AllStageCostumes } from "~/features/costumes/costumesStage.ts";
import { liveCategories, LiveCategoryEnum } from "~/features/events/LiveCategory.ts";
import { filterSetlistEvents } from "~/features/setlists/filterSetlistEvents.ts";
import { SetlistEvents } from "~/features/setlists/searchData.ts";
import { PerformedSongs } from "~/features/songs/songsFiltered.ts";
import { formatTitle } from "~/utils/htmlHeader.ts";
import type { Route } from "./+types/route.ts";
import { SetlistEventCard } from "./SetlistEventCard.tsx";
import { SetlistEventDialog, type SetlistEventDialogSelection } from "./SetlistEventDialog.tsx";
import {
  SetlistYears,
  toSetlistSearchCriteria,
  type SetlistPageFilters,
} from "./setlistPageQuery.ts";
import { useSetlistPageLocation } from "./useSetlistPageLocation.ts";

export const meta: MetaFunction = () => {
  return [
    { title: formatTitle("セットリスト") },
    {
      name: "description",
      content:
        "高嶺のなでしこ (たかねこ) の過去のライブのセットリストを、イベント名・楽曲名・衣装名・会場名から横断検索できます。",
    },
  ];
};

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const origin = new URL(request.url).origin;
  const url = new URL("/data/setlists/lives.json", origin).toString();
  const response = await context.get(cloudflareContext).env.ASSETS.fetch(url);

  if (!response.ok) {
    throw new Response("Setlist index is not found.", { status: 500 });
  }

  // Worker が CPU time exceeded になるのを防止するために、Zod による validation
  // は行わず、生成元と同じ SetlistEvents 型で読み込みます。
  // `/data/setlists/lives.json` は SetlistEvents をそのまま JSON に変換しているため、
  // Zod による validation は必須ではありません。
  const events = await response.json<SetlistEvents>();

  return { events };
};

export const shouldRevalidate = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) => {
  if (currentUrl.pathname == nextUrl.pathname) {
    return false;
  }

  return defaultShouldRevalidate;
};

export default function Component() {
  const { events } = useLoaderData<typeof loader>();
  const {
    searchText,
    filters,
    event: eventParam,
    eventHref,
    updateSearchText,
    updateFilters,
    resetSearch,
    selectEvent,
    closeEvent,
    scrollRestoreKey,
    scrollTopsBySlug,
    saveScrollPosition,
  } = useSetlistPageLocation();
  const [query, setQuery] = useState(searchText);
  const [previousQuery, setPreviousQuery] = useState(searchText);
  const [isComposing, setIsComposing] = useState(false);
  // IME の未確定文字列はローカルに保持し、URL からの復元時には入力欄も更新する。
  if (previousQuery !== searchText) {
    setPreviousQuery(searchText);
    setQuery(searchText);
  }

  const deferredQuery = useDeferredValue(searchText);
  const resultsQuery = eventParam.kind == "omitted" ? deferredQuery : searchText;
  const criteria = useMemo(
    () => toSetlistSearchCriteria(filters, resultsQuery),
    [filters, resultsQuery],
  );
  const results = useMemo(() => filterSetlistEvents(events, criteria), [events, criteria]);
  const showMatchedAct = Boolean(
    resultsQuery ||
    criteria.songTitle ||
    criteria.costumeName ||
    criteria.firstPerformance ||
    criteria.cameraCaptureAllowed ||
    criteria.cover,
  );
  const selectedEventSlug = eventParam.kind == "slug" ? eventParam.slug : undefined;
  const hasSelectedEvent = selectedEventSlug != undefined;
  const slides = useMemo(
    () =>
      hasSelectedEvent
        ? results.map(({ event, matchedActIndexes }) => ({
            event,
            highlightedActIndexes: showMatchedAct ? matchedActIndexes : [],
          }))
        : [],
    [hasSelectedEvent, results, showMatchedAct],
  );
  const selection = useMemo<SetlistEventDialogSelection | undefined>(() => {
    if (selectedEventSlug == undefined) {
      return undefined;
    }
    const index = slides.findIndex(({ event }) => event.slug === selectedEventSlug);
    if (index >= 0) {
      return { slides, index };
    }
    // 一覧の絞り込みから外れていても、指定されたイベントは表示する。
    const event = events.find(({ slug }) => slug === selectedEventSlug);
    return event == undefined
      ? undefined
      : { slides: [{ event, highlightedActIndexes: [] }], index: 0 };
  }, [events, slides, selectedEventSlug]);
  const eventCards = useMemo(
    // 検索の切り替え中も、カードの表示に使った条件でリンク先を開けるようにする。
    () =>
      results.map(({ event }) => (
        <li key={event.slug}>
          <SetlistEventCard event={event} to={eventHref(event.slug, resultsQuery)} />
        </li>
      )),
    [eventHref, results, resultsQuery],
  );
  const totalActCount = useMemo(
    () => results.reduce((sum, result) => sum + result.event.actCount, 0),
    [results],
  );

  const resetFilters = () => {
    setQuery("");
    resetSearch();
  };

  return (
    <div className="container mx-auto lg:max-w-5xl">
      <section className={pageBox("my-8 px-4")}>
        <div>
          <h1 className="page-heading mb-6">セットリスト</h1>

          <p className="mx-2 mb-2">
            過去のライブのセットリストを、イベント名・曲名・衣装名・会場名から探せます。
          </p>

          <div className="ml-auto flex w-fit flex-wrap gap-1">
            <Link
              to="/calendar"
              className="flex h-8 items-center gap-1 rounded-full px-2 text-sm hover:bg-zinc-100"
            >
              <HiOutlineCalendarDays className="size-4.5 text-nadeshiko-600" />
              <span className="block">スケジュール</span>
              <HiChevronRight className="text-nadeshiko-600" />
            </Link>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="box-border flex h-10 items-center gap-2 rounded-full border border-zinc-300 px-3 focus-within:border-zinc-400">
            <HiMagnifyingGlass className="flex-none text-zinc-400" />
            <input
              name="q"
              className="min-w-0 flex-1 outline-none"
              value={query}
              autoComplete="off"
              onChange={(event) => {
                const nextQuery = event.currentTarget.value;
                setQuery(nextQuery);
                if (!isComposing) {
                  updateSearchText(nextQuery);
                }
              }}
              onCompositionStart={() => {
                setIsComposing(true);
              }}
              onCompositionEnd={(event) => {
                const nextQuery = event.currentTarget.value;
                setIsComposing(false);
                setQuery(nextQuery);
                updateSearchText(nextQuery);
              }}
              placeholder="イベント・曲・衣装・会場で検索"
            />
            {query != "" && (
              <button
                className="flex size-5 items-center justify-center rounded-full"
                onClick={() => {
                  setQuery("");
                  updateSearchText("");
                }}
              >
                <HiXMark className="size-full text-zinc-500" />
              </button>
            )}
          </div>

          <div>
            <Drawer.Root swipeDirection="right">
              <Drawer.Trigger className="ml-auto flex h-10 graceful-button items-center justify-center gap-1 rounded-xl px-4">
                <HiAdjustmentsHorizontal className="size-5" />
                <span>フィルタ</span>
              </Drawer.Trigger>

              <Drawer.Portal className="relative z-50">
                <Drawer.Backdrop
                  className={clsx(
                    dialogBackdropStyle(),
                    "opacity-[calc(1-var(--drawer-swipe-progress,0))] data-swiping:duration-0",
                    "data-swipe-dismiss:duration-150 data-swipe-dismiss:ease-out",
                  )}
                />
                <Drawer.Viewport className="fixed inset-0 flex items-end justify-end overflow-hidden">
                  <Drawer.Popup
                    className={clsx(
                      "h-dvh w-10/12 max-w-lg overflow-y-auto bg-white shadow-xl",
                      "transform-[translateX(var(--drawer-swipe-movement-x,0px))]",
                      "transition-transform duration-300 ease-in-out",
                      "data-ending-style:transform-[translateX(100%)] data-starting-style:transform-[translateX(100%)]",
                      "data-swipe-dismiss:duration-[max(120ms,calc(var(--drawer-swipe-strength,1)*300ms))]",
                      "data-swiping:duration-0",
                    )}
                  >
                    <Drawer.Content className="space-y-8 p-4">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <Drawer.Title className="text-base font-semibold text-gray-800">
                          フィルタ
                        </Drawer.Title>
                        <Drawer.Close render={<XMarkButton aria-label="閉じる" />} />
                      </div>

                      <SetlistFilterForm filters={filters} onFilterChange={updateFilters} />

                      <div className="flex flex-wrap justify-stretch gap-2 pt-4">
                        <button
                          type="button"
                          className="h-10 flex-1 rounded-xl border border-zinc-300 px-4 text-nowrap text-zinc-600 hover:bg-zinc-100"
                          onClick={resetFilters}
                        >
                          クリア
                        </button>
                        <Drawer.Close className="flex graceful-button w-auto flex-1 items-center justify-center gap-2 rounded-xl px-4">
                          <span className="block text-nowrap">検索する</span>
                          <span className="block rounded-full bg-white px-2 py-0.5 text-xs text-nadeshiko-800">
                            {results.length}
                          </span>
                        </Drawer.Close>
                      </div>
                    </Drawer.Content>
                  </Drawer.Popup>
                </Drawer.Viewport>
              </Drawer.Portal>
            </Drawer.Root>
          </div>
        </div>

        <div className="mt-6 ml-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-600">
          <p>
            {results.length} 件 / {totalActCount} ステージ
          </p>
          {resultsQuery != "" && <p>検索: {resultsQuery}</p>}
        </div>

        {eventParam.kind != "omitted" && selection == undefined && (
          <output className="mt-4 block rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
            指定されたセットリストは見つかりません。
          </output>
        )}
        {results.length == 0 ? (
          <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 px-4 py-12 text-center text-gray-500">
            条件に一致するセットリストはありません。
          </div>
        ) : (
          <ul className="mt-4 space-y-4 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
            {eventCards}
          </ul>
        )}
        <SetlistEventDialog
          selection={selection}
          scrollRestoreKey={scrollRestoreKey}
          scrollTopsBySlug={scrollTopsBySlug}
          onScrollPositionChange={saveScrollPosition}
          onSelectedEventChange={selectEvent}
          onClose={closeEvent}
        />
      </section>
    </div>
  );
}

interface SetlistFilterFormProps {
  filters: SetlistPageFilters;
  onFilterChange: (changes: Partial<SetlistPageFilters>) => void;
}

const SetlistFilterForm: React.FC<SetlistFilterFormProps> = ({
  filters,
  onFilterChange,
}: SetlistFilterFormProps) => {
  const sortedPerformedSongs = useMemo(
    () => [...PerformedSongs].toSorted((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  return (
    <div className="space-y-6">
      <CheckboxFilter
        label="年"
        values={filters.years}
        onChange={(value) => onFilterChange({ years: value })}
        options={SetlistYears.map((year) => ({ value: year, label: `${year} 年` }))}
      />
      <CheckboxFilter
        label="ライブ種別"
        values={filters.liveCategories}
        onChange={(value) => onFilterChange({ liveCategories: value })}
        options={LiveCategoryEnum.options.map((category) => ({
          value: category,
          label: liveCategories[category].name,
        }))}
      />

      <SelectFilter
        label="楽曲"
        value={filters.songSlug}
        onChange={(value) => onFilterChange({ songSlug: value })}
        options={sortedPerformedSongs.map((song) => ({ value: song.slug, label: song.name }))}
      />
      <SelectFilter
        label="衣装"
        value={filters.costumeSlug}
        onChange={(value) => onFilterChange({ costumeSlug: value })}
        optionGroups={StageCostumeFilterOptionGroups}
      />
      <BooleanFilterGroup
        label="その他"
        options={[
          {
            checked: filters.firstPerformance,
            onChange: (checked) => onFilterChange({ firstPerformance: checked }),
            text: "初披露あり",
          },
          {
            checked: filters.cameraCaptureAllowed,
            onChange: (checked) => onFilterChange({ cameraCaptureAllowed: checked }),
            text: "撮影可能あり",
          },
          {
            checked: filters.cover,
            onChange: (checked) => onFilterChange({ cover: checked }),
            text: "カバー曲あり",
          },
        ]}
      />
    </div>
  );
};

interface BooleanFilterOption {
  checked: boolean;
  onChange: (checked: boolean) => void;
  text: string;
}

interface BooleanFilterGroupProps {
  label: string;
  options: BooleanFilterOption[];
}

const BooleanFilterGroup: React.FC<BooleanFilterGroupProps> = ({
  label,
  options,
}: BooleanFilterGroupProps) => {
  return (
    <fieldset className="space-y-2">
      <legend className="block font-semibold text-gray-600">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Checkbox.Root
            key={option.text}
            checked={option.checked}
            onCheckedChange={option.onChange}
            className={clsx(
              "group flex h-8 w-fit items-center justify-center rounded-full px-3 text-sm select-none",
              "bg-zinc-100 font-semibold text-zinc-500 hover:bg-zinc-200 hover:text-zinc-600",
              "data-checked:box-content data-checked:border-0 data-checked:graceful-selected-item",
            )}
          >
            {option.text}
          </Checkbox.Root>
        ))}
      </div>
    </fieldset>
  );
};

interface SelectFilterProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options?: SelectFilterOption[] | undefined;
  optionGroups?: SelectFilterOptionGroup[] | undefined;
  includeAll?: boolean | undefined;
}

interface SelectFilterOption {
  value: string;
  label: string;
}

interface SelectFilterOptionGroup {
  label: string;
  options: SelectFilterOption[];
}

const SelectFilter: React.FC<SelectFilterProps> = ({
  label,
  value,
  onChange,
  options,
  optionGroups,
  includeAll = true,
}: SelectFilterProps) => {
  return (
    <label className="block space-y-2">
      <span className="block font-semibold text-gray-600">{label}</span>
      <select
        className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        {includeAll && <option value="">すべて</option>}
        {options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {optionGroups?.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
};

const StageCostumeFilterOptionGroups: SelectFilterOptionGroup[] = AllStageCostumes.reduce<
  SelectFilterOptionGroup[]
>((groups, costume) => {
  const year = costume.liveDebut.slice(0, 4);
  const label = `${year} 年`;
  const option = {
    value: costume.slug,
    label: costume.name,
  };

  if (groups.some((group) => group.label == label)) {
    return groups.map((group) =>
      group.label == label ? { ...group, options: [...group.options, option] } : group,
    );
  }

  return [...groups, { label, options: [option] }];
}, []);
