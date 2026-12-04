import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { ChatWindow } from "@/components/conseiller/chat-window";
import { ThreadSidebar } from "@/components/conseiller/thread-sidebar";
import { createThread, deleteThread, loadThreads, type Thread } from "@/lib/threads";

export const Route = createFileRoute("/conseiller/$threadId")({
  // Whitelisted to the single "creation" value: search params come from an atelier link
  // and are attacker-controllable, so anything else normalizes to undefined instead of
  // being forwarded into the /api/chat body as a free-form mode.
  validateSearch: (search: Record<string, unknown>): { mode?: "creation" | undefined } => ({
    mode: search["mode"] === "creation" ? "creation" : undefined,
  }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Conversation — Conseillère Essence d'Or" },
      {
        name: "description",
        content: "Votre conversation avec la conseillère parfum Essence d'Or.",
      },
      { property: "og:title", content: "Conversation — Conseillère Essence d'Or" },
      { property: "og:description", content: "Trouvez ou créez votre parfum idéal." },
    ],
  }),
  // Threads live only in this browser's localStorage, so there is nothing for the server
  // to render: opting out of SSR avoids a shell that cannot match the client tree.
  ssr: false,
  component: Page,
});

function Page() {
  const { threadId } = Route.useParams();
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  // Lazy initializer: lib/threads is the sole owner of the storage key, and this page
  // keeps the in-memory mirror that ChatWindow re-reads via onSaved after each turn.
  const [threads, setThreads] = useState<Thread[]>(() => loadThreads());
  const current = threads.find((thread) => thread.id === threadId);

  const refresh = useCallback(() => setThreads(loadThreads()), []);

  const createConversation = useCallback(() => {
    const thread = createThread();
    refresh();
    void navigate({ to: "/conseiller/$threadId", params: { threadId: thread.id } });
  }, [navigate, refresh]);

  const removeConversation = useCallback(
    (id: string) => {
      deleteThread(id);
      const remainingThreads = loadThreads();
      setThreads(remainingThreads);

      // Deleting a non-active thread is sidebar-only; navigating away from a conversation
      // the user is reading would be surprising.
      if (id !== threadId) return;

      // The URL must always address an existing thread, hence fall back to creating one
      // rather than redirecting to the /conseiller index.
      const next = remainingThreads[0] ?? createThread();
      refresh();
      void navigate({ to: "/conseiller/$threadId", params: { threadId: next.id } });
    },
    [navigate, refresh, threadId],
  );

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-6 py-10 md:grid-cols-[240px_1fr]">
      <ThreadSidebar
        activeId={threadId}
        onCreate={createConversation}
        onDelete={removeConversation}
        threads={threads}
      />
      {/* Remounting binds useChat and its transport body to the selected thread. */}
      <ChatWindow
        key={threadId}
        threadId={threadId}
        // Snapshot from local state, not a live subscription: persistence is one-way
        // (ChatWindow writes, onSaved re-reads), so props only seed the new mount.
        initial={current?.messages ?? []}
        mode={mode}
        onSaved={refresh}
      />
    </section>
  );
}
