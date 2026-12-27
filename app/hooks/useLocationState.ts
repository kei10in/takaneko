import { useCallback, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";

interface ReplaceableLocation {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
}

export const useLocationState = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state: unknown = location.state;
  const latestLocation = useRef<ReplaceableLocation>(location);

  useLayoutEffect(() => {
    latestLocation.current = location;
  }, [location]);

  const replaceLocation = useCallback(
    (update: (previous: ReplaceableLocation) => ReplaceableLocation) => {
      const previous = latestLocation.current;
      const next = update(previous);
      if (next === previous) {
        return;
      }
      latestLocation.current = next;
      void navigate(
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
  const setState = useCallback(
    (update: (previous: unknown) => unknown) => {
      replaceLocation((previous) => {
        const nextState = update(previous.state);
        return Object.is(nextState, previous.state) ? previous : { ...previous, state: nextState };
      });
    },
    [replaceLocation],
  );

  return [state, setState, replaceLocation] as const;
};
