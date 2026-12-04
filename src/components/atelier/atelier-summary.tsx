import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bouchons, couleurs, etapes, formes, formesEtiquette, verres } from "@/lib/atelier";
import { formatPrix } from "@/lib/parfums";
import type { CreationState } from "./atelier-state";

function nomOption(opts: readonly { id: string; nom: string }[], id: string) {
  return opts.find((opt) => opt.id === id)?.nom ?? id;
}

export function AtelierSummary({ creation }: { creation: CreationState }) {
  const {
    notes,
    taille,
    nom,
    forme,
    couleur,
    formeEtiquette,
    texte,
    bouchon,
    verre,
    complet,
    lienCommande,
  } = creation;

  return (
    <div className="border-t border-border pt-6">
      <p className="eyebrow mt-6">Votre création</p>
      <h3 className="mt-2 break-words text-3xl">{nom || "Mon Essence"}</h3>
      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
        {etapes.map((etape) => (
          <li key={etape.key}>
            {etape.titre} : <span className="text-foreground">{notes[etape.key] ?? "—"}</span>
          </li>
        ))}
        <li>
          Flacon :{" "}
          <span className="text-foreground">
            {taille.ml} ml · {nomOption(formes, forme)} · verre {nomOption(verres, verre)}
          </span>
        </li>
        <li>
          Bouchon : <span className="text-foreground">{nomOption(bouchons, bouchon)}</span>
        </li>
        <li>
          Étiquette :{" "}
          <span className="text-foreground">
            {nomOption(couleurs, couleur)} · {nomOption(formesEtiquette, formeEtiquette)}
          </span>
        </li>
        {texte && (
          <li>
            Dédicace : <span className="text-foreground">{texte}</span>
          </li>
        )}
      </ul>
      <p className="mt-5 text-2xl text-primary">{formatPrix(taille.prix)}</p>
      {/* The WhatsApp link is the order record: creation.lienCommande must carry every selected
          bottle and label option while preserving the fixed size price unchanged. */}
      {complet ? (
        <Button asChild className="mt-5 h-auto w-full whitespace-normal py-3">
          <a href={lienCommande} target="_blank" rel="noreferrer">
            <Send /> Commander via WhatsApp
          </a>
        </Button>
      ) : (
        <p className="mt-5 text-xs text-muted-foreground">
          Choisissez vos trois notes pour commander.
        </p>
      )}
    </div>
  );
}
