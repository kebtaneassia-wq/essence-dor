import { etapes, couleurNote } from "@/lib/atelier";
import { fonds, photos, textes } from "./atelier-options";
import type { CreationState } from "./atelier-state";

export function AtelierPreview({ creation }: { creation: CreationState }) {
  const { notes, nom, forme, couleur, formeEtiquette, encre, police, bouchon, verre, texte } =
    creation;

  return (
    <aside className="lg:sticky lg:top-24 lg:w-full lg:max-w-[calc(100vh-9rem)] lg:self-start lg:justify-self-center">
      <div
        className="bottle-preview relative isolate aspect-square overflow-hidden"
        data-forme={forme}
        aria-label="Aperçu de votre flacon"
      >
        <img
          src={photos[forme]}
          alt={`Votre flacon ${forme}`}
          width={768}
          height={768}
          className="h-full w-full object-cover"
        />
        {verre !== "transparent" && (
          <div className={`bottle-glass glass-${verre}`} aria-hidden="true" />
        )}
        {/* Liquid tints are derived from the same note helper the order text uses, so the
            preview and the WhatsApp message can never disagree about the chosen notes. */}
        <div className="bottle-liquid" aria-hidden="true">
          {etapes.map((etape) => (
            <div key={etape.key} className={`liquid-${couleurNote(notes[etape.key])}`} />
          ))}
        </div>
        <div className={`bottle-cap cap-${bouchon}`} aria-hidden="true" />
        <div
          data-forme={forme}
          data-etiquette={formeEtiquette}
          className={`bottle-label ${fonds[couleur]} ${textes[encre]} label-${police}`}
        >
          <span className="bottle-name">{nom || "Mon Essence"}</span>
          {texte && <span className="bottle-dedication">{texte}</span>}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Teinte illustrative selon les notes choisies.
      </p>
    </aside>
  );
}
