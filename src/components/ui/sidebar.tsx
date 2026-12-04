// Public barrel for the sidebar: implementations are split across sidebar-context /
// -provider / -base / -layout / -menu(-variants), but consumers keep importing from here so
// the shadcn API surface stays unchanged. Order is documentation-only, not load-bearing.
"use client";

export { useSidebar } from "./sidebar-context";
export { SidebarProvider } from "./sidebar-provider";
export { Sidebar, SidebarInset, SidebarRail, SidebarTrigger } from "./sidebar-base";
export {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarSeparator,
} from "./sidebar-layout";
export {
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "./sidebar-menu";
