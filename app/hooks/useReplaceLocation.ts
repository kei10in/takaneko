import { useCallback, useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router";

interface ReplaceableLocation {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
}

export const useReplaceLocation = <T extends ReplaceableLocation>(location: T) => {
  const navigate = useNavigate();
  const latestLocation = useRef(location);

  useLayoutEffect(() => {
    latestLocation.current = location;
  }, [location]);

  return useCallback(
    (update: (previous: T) => T) => {
      const previous = latestLocation.current;
      const next = update(previous);
      if (next === previous) {
        return;
      }
      latestLocation.current = next;
      return navigate(
        { pathname: next.pathname, search: next.search, hash: next.hash },
        {
          replace: true,
          preventScrollReset: true,
          defaultShouldRevalidate: false,
          state: next.state,
        },
      );
    },
    [navigate],
  );
};
