import { ConversationEmptyState } from "@/components/ai-elements/conversation";
import { Button } from "@/components/ui/button";
import { choixConseiller } from "@/lib/conseiller";
import { Search, Sparkles } from "lucide-react";

export function ChatSuggestions({
  busy,
  mode,
  onSelect,
}: {
  busy: boolean;
  mode?: "creation" | undefined;
  onSelect: (message: string) => void;
}) {
  return (
    <>
      <ConversationEmptyState
        title="Bonjour, je suis Ambre ✦"
        description={
          mode === "creation"
            ? "Quel parfum aimeriez-vous créer ? Décrivez vos envies, une sensation ou un souvenir."
            : "Souhaitez-vous créer votre parfum ou que je vous aide à en trouver un ?"
        }
      />
      <div className="flex flex-wrap justify-center gap-3">
        {choixConseiller
          .filter((choice) => mode !== "creation" || choice.id === "creation")
          .map((choice) => (
            <Button
              key={choice.id}
              variant="outline"
              disabled={busy}
              onClick={() => onSelect(choice.message)}
            >
              {choice.id === "creation" ? (
                <Sparkles className="size-4" />
              ) : (
                <Search className="size-4" />
              )}
              {choice.label}
            </Button>
          ))}
      </div>
    </>
  );
}
