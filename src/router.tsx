import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // Relies on the platform restoring position; persisting it here would double-apply
    // scroll on back/forward and fight the atelier's sticky preview column.
    scrollRestoration: true,
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  // Factory, not a singleton: root reads queryClient from route context, which is
  // rebuilt per render() so server and browser instances never share cache state.
  return router;
};
