import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { createThread, loadThreads } from "@/lib/threads";

export const Route = createFileRoute("/conseiller/")({
  // Same whitelist as /conseiller/$threadId: the atelier link's ?mode=creation is the
  // only accepted value, and it must survive the redirect or the intent is lost.
  validateSearch: (search: Record<string, unknown>): { mode?: "creation" | undefined } => ({ mode: search["mode"] === "creation" ? "creation" : undefined }),
  head: () => ({ meta: [
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { title: "Conseillère parfum — Essence d'Or" },
    { name: "description", content: "Discutez avec notre conseillère intelligente pour trouver votre parfum idéal." },
    { property: "og:title", content: "Conseillère parfum — Essence d'Or" },
    { property: "og:description", content: "Un assistant pour trouver ou créer le parfum qui vous ressemble." },
  ] }),
  component: Redirect,
});

function Redirect() {
  const navigate = useNavigate();
  const { mode } = Route.useSearch();
  useEffect(() => {
    // A creation intent always starts a fresh thread so the atelier's note choices are
    // not mixed into an unrelated saved conversation; otherwise resume the newest one.
    const t = (mode === "creation" ? createThread() : loadThreads()[0] ?? createThread());
    // replace, not push: /conseiller must not stay in history as a dead end that
    // re-creates threads on every back-navigation.
    void navigate({ to: "/conseiller/$threadId", params: { threadId: t.id }, search: { mode }, replace: true });
  }, [navigate, mode]);
  // Nothing renders while redirecting; returning null avoids a layout flash around the
  // sidebar grid the $threadId page owns.
  return null;
}
