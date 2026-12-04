import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bouchons, formes, tailles, verres } from "@/lib/atelier";
import { photos, verreSwatches, type FormeId } from "./atelier-options";
import type { BouchonId, CreationState, Taille, VerreId } from "./atelier-state";

function ContenancePicker({
  taille,
  onSelect,
}: {
  taille: Taille;
  onSelect: (taille: Taille) => void;
}) {
  return (
    <div>
      <p className="mb-3 mt-5 text-sm text-muted-foreground">Contenance</p>
      <div className="flex flex-wrap gap-3">
        {tailles.map((option) => (
          <Button
            key={option.ml}
            variant={taille.ml === option.ml ? "default" : "outline"}
            aria-pressed={taille.ml === option.ml}
            onClick={() => onSelect(option)}
          >
            {option.ml} ml
          </Button>
        ))}
      </div>
    </div>
  );
}

function FormePicker({ forme, onSelect }: { forme: FormeId; onSelect: (forme: FormeId) => void }) {
  return (
    <div>
      <p className="mb-3 mt-6 text-sm text-muted-foreground">Forme de la bouteille</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {formes.map((option) => (
          <Button
            key={option.id}
            variant="outline"
            aria-label={`Flacon ${option.nom}`}
            aria-pressed={forme === option.id}
            onClick={() => onSelect(option.id)}
            className={`h-auto flex-col gap-0 overflow-hidden p-0 ${
              forme === option.id ? "border-primary ring-1 ring-primary" : ""
            }`}
          >
            <img
              src={photos[option.id]}
              alt=""
              width={768}
              height={768}
              loading="lazy"
              className="aspect-square w-full object-cover"
            />
            <span className="flex w-full items-center justify-center gap-1 py-3 text-xs">
              {option.nom}
              {forme === option.id && <Check className="size-3" />}
            </span>
          </Button>
        ))}
      </div>
    </div>
  );
}

function VerrePicker({ verre, onSelect }: { verre: VerreId; onSelect: (verre: VerreId) => void }) {
  return (
    <div>
      <p className="mb-3 mt-6 text-sm text-muted-foreground">Couleur du verre</p>
      <div className="flex flex-wrap gap-3">
        {verres.map((option) => (
          <Button
            key={option.id}
            size="icon"
            variant="outline"
            aria-label={`Verre ${option.nom}`}
            title={option.nom}
            aria-pressed={verre === option.id}
            onClick={() => onSelect(option.id)}
            className={`${verreSwatches[option.id]} ${
              verre === option.id ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
            }`}
          >
            <span className="sr-only">{option.nom}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

function BouchonPicker({
  bouchon,
  onSelect,
}: {
  bouchon: BouchonId;
  onSelect: (bouchon: BouchonId) => void;
}) {
  return (
    <div>
      <p className="mb-3 mt-6 text-sm text-muted-foreground">Couleur du bouchon</p>
      <div className="flex flex-wrap gap-3">
        {bouchons.map((option) => (
          <Button
            key={option.id}
            size="icon"
            variant="outline"
            aria-label={`Bouchon ${option.nom}`}
            title={option.nom}
            aria-pressed={bouchon === option.id}
            onClick={() => onSelect(option.id)}
            className={`cap-swatch cap-${option.id} ${
              bouchon === option.id
                ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                : ""
            }`}
          >
            <span className="sr-only">{option.nom}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

export function FlaconStep({ creation }: { creation: CreationState }) {
  const { taille, setTaille, forme, setForme, bouchon, setBouchon, verre, setVerre } = creation;

  return (
    <div className="border-b border-border pb-8">
      <h2 className="text-3xl">2. Votre flacon</h2>
      <div className="space-y-2">
        <ContenancePicker taille={taille} onSelect={setTaille} />
        <FormePicker forme={forme} onSelect={setForme} />
        <VerrePicker verre={verre} onSelect={setVerre} />
        <BouchonPicker bouchon={bouchon} onSelect={setBouchon} />
      </div>
    </div>
  );
}
