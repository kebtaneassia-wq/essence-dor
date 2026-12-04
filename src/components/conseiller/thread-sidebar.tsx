"use client";

import { Link } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Thread } from "@/lib/threads";

export function ThreadSidebar({
  activeId,
  onCreate,
  onDelete,
  threads,
}: {
  activeId: string;
  onCreate: () => void;
  onDelete: (threadId: string) => void;
  threads: Thread[];
}) {
  return (
    <aside className="space-y-2">
      <Button className="w-full gap-2" onClick={onCreate}>
        <Plus className="size-4" /> Nouvelle
      </Button>
      {/* Threads come from localStorage via the route; this list is a read-only view,
          so create/delete callbacks own all mutation and re-read. */}
      {threads.map((thread) => (
        <div
          key={thread.id}
          className={`flex items-center gap-1 border px-3 py-2 text-sm ${
            thread.id === activeId
              ? "border-primary text-primary"
              : "border-border text-muted-foreground"
          }`}
        >
          <Link
            to="/conseiller/$threadId"
            params={{ threadId: thread.id }}
            className="flex-1 truncate"
          >
            {thread.title}
          </Link>
          {/* Delete sits next to the link rather than inside it so navigation and
              removal never share a click target. */}
          <Button
            size="icon"
            variant="ghost"
            aria-label="Supprimer"
            onClick={() => onDelete(thread.id)}
          >
            <Trash2 className="size-3.5 hover:text-destructive" />
          </Button>
        </div>
      ))}
    </aside>
  );
}
