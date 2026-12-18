import { useCallback, useState } from "react";

const idle = { shown: null, requested: null };

// A switch can be interrupted. Only the latest destination should open when the exit ends.
export default function usePanels() {
  const [{ shown, requested }, update] = useState(idle);
  const setPanel = useCallback((value) => {
    update((state) => {
      const next = typeof value === "function" ? value(state.requested) : value;
      if (next === state.requested) return state;
      return { shown: state.shown || next, requested: next };
    });
  }, []);
  const finish = useCallback((which) => {
    update((state) =>
      state.shown === which ? { shown: state.requested, requested: state.requested } : state,
    );
  }, []);
  return { panel: shown, setPanel, exiting: shown !== requested, finish };
}
