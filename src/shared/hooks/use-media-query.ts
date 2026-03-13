import { useEffect, useState } from "react";

type LegacyMediaQueryList = MediaQueryList & {
  addListener?: (listener: (event: MediaQueryListEvent) => void) => void;
  removeListener?: (listener: (event: MediaQueryListEvent) => void) => void;
};

export function useMediaQuery(query: string, defaultValue = false) {
  const getMatches = () => {
    if (typeof globalThis === "undefined" || typeof globalThis.matchMedia !== "function") {
      return defaultValue;
    }

    return globalThis.matchMedia(query).matches;
  };

  const [matches, setMatches] = useState(getMatches);

  useEffect(() => {
    if (typeof globalThis === "undefined" || typeof globalThis.matchMedia !== "function") {
      return undefined;
    }

    const mediaQuery = globalThis.matchMedia(query) as LegacyMediaQueryList;
    const handleChange = (event?: MediaQueryListEvent) => {
      setMatches(event?.matches ?? mediaQuery.matches);
    };

    handleChange();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => {
        mediaQuery.removeEventListener("change", handleChange);
      };
    }

    const addLegacyListener = mediaQuery.addListener?.bind(mediaQuery);
    const removeLegacyListener = mediaQuery.removeListener?.bind(mediaQuery);

    if (typeof addLegacyListener === "function") {
      addLegacyListener(handleChange);
      return () => {
        removeLegacyListener?.(handleChange);
      };
    }

    return undefined;
  }, [query]);

  return matches;
}
