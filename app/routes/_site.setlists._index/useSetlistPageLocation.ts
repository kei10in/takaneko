import equal from "fast-deep-equal";
import { startTransition, useCallback, useMemo, useOptimistic, useState } from "react";
import { NavigationType, useLocation, useNavigationType } from "react-router";
import { useReplaceLocation } from "~/hooks/useReplaceLocation.ts";
import {
  emptySetlistPageFilters,
  formatSetlistPageQuery,
  parseSetlistPageQuery,
  type SetlistPageFilters,
  type SetlistPageQuery,
} from "./setlistPageQuery.ts";

interface SetlistLocation {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
  query: SetlistPageQuery;
}

const isScrollTopsBySlug = (value: unknown): value is Record<string, number> =>
  typeof value == "object" &&
  value != null &&
  Object.values(value).every(
    (scrollTop) => typeof scrollTop == "number" && Number.isFinite(scrollTop) && scrollTop >= 0,
  );

const readScrollTopsBySlug = (state: unknown): Record<string, number> =>
  typeof state == "object" &&
  state != null &&
  "scrollTopsBySlug" in state &&
  isScrollTopsBySlug(state.scrollTopsBySlug)
    ? state.scrollTopsBySlug
    : {};

const withQuery = (location: SetlistLocation, query: SetlistPageQuery): SetlistLocation => ({
  ...location,
  search: formatSetlistPageQuery(query),
  query,
});

export const useSetlistPageLocation = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const parsed = useMemo(() => parseSetlistPageQuery(location.search), [location.search]);
  const [stableListParams, setStableListParams] = useState(() => ({
    filters: parsed.filters,
    otherParams: parsed.otherParams,
  }));
  const filters = equal(stableListParams.filters, parsed.filters)
    ? stableListParams.filters
    : parsed.filters;
  const otherParams = equal(stableListParams.otherParams, parsed.otherParams)
    ? stableListParams.otherParams
    : parsed.otherParams;
  // キーワードや詳細だけの変更で、絞り込み条件とリンクの付加パラメーターを作り直さない。
  if (filters !== stableListParams.filters || otherParams !== stableListParams.otherParams) {
    setStableListParams({ filters, otherParams });
  }
  const snapshot = useMemo<SetlistLocation>(
    () => ({ ...location, query: { ...parsed, filters, otherParams } }),
    [filters, location, otherParams, parsed],
  );
  const replaceLocation = useReplaceLocation(snapshot);
  // スクロール位置の保存では parsed.event が変わらないため、閉じ始めた詳細を開き直さない。
  const [visibleEvent, hideEvent] = useOptimistic(
    parsed.event,
    (currentEvent, closingEvent: SetlistPageQuery["event"]): SetlistPageQuery["event"] =>
      currentEvent === closingEvent ? { kind: "omitted" } : currentEvent,
  );

  const [scrollRestoreKey, setScrollRestoreKey] = useState(location.key);
  // スクロール保存でも location.key は変わるため、履歴移動のときだけ復元し直す。
  if (navigationType === NavigationType.Pop && scrollRestoreKey !== location.key) {
    setScrollRestoreKey(location.key);
  }
  const scrollTopsBySlug = useMemo(() => readScrollTopsBySlug(location.state), [location.state]);

  const eventHref = useCallback(
    (slug: string, text: string) =>
      formatSetlistPageQuery({
        text,
        filters,
        otherParams,
        event: { kind: "slug", slug },
      }) + location.hash,
    [filters, location.hash, otherParams],
  );
  const replaceSearch = (update: (previous: SetlistPageQuery) => SetlistPageQuery) => {
    void replaceLocation((previous) =>
      withQuery({ ...previous, hash: "", state: null }, update(previous.query)),
    );
  };
  const selectEvent = useCallback(
    (slug: string) => {
      void replaceLocation((previous) => {
        const { event } = previous.query;
        if (event.kind != "slug" || event.slug === slug) {
          return previous;
        }
        return withQuery(previous, { ...previous.query, event: { kind: "slug", slug } });
      });
    },
    [replaceLocation],
  );
  const closeEvent = () => {
    startTransition(async () => {
      // Drawer がスワイプ位置を保つには、URL の更新を待たず閉じ始める必要がある。
      hideEvent(parsed.event);
      await replaceLocation((previous) => {
        if (previous.query.event.kind == "omitted") {
          return previous;
        }
        return withQuery(
          { ...previous, state: null },
          { ...previous.query, event: { kind: "omitted" } },
        );
      });
    });
  };
  const saveScrollPosition = useCallback(
    (slug: string, scrollTop: number) => {
      void replaceLocation((previous) => {
        const scrollTops = readScrollTopsBySlug(previous.state);
        if (previous.query.event.kind != "slug" || scrollTops[slug] === scrollTop) {
          return previous;
        }
        return {
          ...previous,
          state: { scrollTopsBySlug: { ...scrollTops, [slug]: scrollTop } },
        };
      });
    },
    [replaceLocation],
  );

  return {
    searchText: parsed.text,
    filters,
    event: visibleEvent,
    eventHref,
    updateSearchText: (text: string) => replaceSearch((previous) => ({ ...previous, text })),
    updateFilters: (changes: Partial<SetlistPageFilters>) =>
      replaceSearch((previous) => ({
        ...previous,
        filters: { ...previous.filters, ...changes },
      })),
    resetSearch: () =>
      replaceSearch((previous) => ({ ...previous, text: "", filters: emptySetlistPageFilters() })),
    selectEvent,
    closeEvent,
    scrollRestoreKey,
    scrollTopsBySlug,
    saveScrollPosition,
  };
};
