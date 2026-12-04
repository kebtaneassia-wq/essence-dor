import * as React from "react";

// Breakpoint shared with the sidebar layout; 768px matches Tailwind's md: prefix, so a
// viewport below it renders the sheet-based sidebar instead of the desktop column.
const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  // undefined marks "not measured yet" so the server render and the first client render
  // both report false rather than guessing a viewport width.
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    // matchMedia fires only on threshold crossings; the handler still re-reads innerWidth.
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    // Subscribe and sync immediately: mount can already be inside the mobile range.
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
}
