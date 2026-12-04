// Tunables live here so the provider, base and layout modules share one source without
// importing each other. The cookie persists open/collapsed across reloads and SSR renders,
// which is what keeps the sidebar from flashing closed on first paint; its name must stay in
// sync with any server-side reader.
import * as React from "react";

export const SIDEBAR_COOKIE_NAME = "sidebar_state";
export const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
export const SIDEBAR_WIDTH = "16rem";
// Mobile uses a wider sheet because it overlays content instead of reserving a column.
export const SIDEBAR_WIDTH_MOBILE = "18rem";
export const SIDEBAR_WIDTH_ICON = "3rem";
export const SIDEBAR_KEYBOARD_SHORTCUT = "b";

export type SidebarContextProps = {
  // `state` is the CSS-facing form of `open`; the two mobile flags are separate because the
  // desktop collapse preference and the transient sheet must not overwrite each other.
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
};

export const SidebarContext = React.createContext<SidebarContextProps | null>(null);

export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }

  return context;
}
