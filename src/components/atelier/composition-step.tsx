import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { etapes } from "@/lib/atelier";
import type { CreationState } from "./atelier-state";

type Etape = (typeof etapes)[number];

function NoteSelect({
  etape,
  note,
  onSelect,
}: {
  etape: Etape;
  note: string;
  onSelect: (note: string) => void;
}) {
  return (
    <div>
      <label id={`label-${etape.key}`} className="mb-2 block text-sm text-muted-foreground">
        {etape.titre}
      </label>
      <Select value={note} onValueChange={onSelect}>
        <SelectTrigger aria-labelledby={`label-${etape.key}`} className="h-12 w-full bg-card">
          <SelectValue placeholder="Choisir une note" />
        </SelectTrigger>
        <SelectContent>
          {etape.opts.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function CompositionStep({ creation }: { creation: CreationState }) {
  const { notes, setNote } = creation;

  return (
    <div className="space-y-5 border-b border-border pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl">1. Votre composition</h2>
        <Button asChild variant="outline">
          <Link to="/conseiller" search={{ mode: "creation" }}>
            <Sparkles className="size-4" /> Choisir avec Ambre
          </Link>
        </Button>
      </div>
      {etapes.map((etape) => (
        <NoteSelect
          key={etape.key}
          etape={etape}
          note={notes[etape.key] ?? ""}
          onSelect={(note) => setNote(etape.key, note)}
        />
      ))}
    </div>
  );
}
