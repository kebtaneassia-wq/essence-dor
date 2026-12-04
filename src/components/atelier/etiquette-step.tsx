import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { couleurs, encres, formesEtiquette, polices } from "@/lib/atelier";
import { fonds, swatches, type EncreId, type FondId } from "./atelier-options";
import type { CreationState, EtiquetteFormeId, PoliceId } from "./atelier-state";

function ChampEtiquette({
  id,
  label,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-muted-foreground">
        {label}
      </label>
      <Input
        id={id}
        value={value}
        maxLength={40}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function FormeEtiquettePicker({
  value,
  onSelect,
}: {
  value: EtiquetteFormeId;
  onSelect: (value: EtiquetteFormeId) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Forme de l'étiquette</p>
      <div className="flex flex-wrap gap-3">
        {formesEtiquette.map((option) => (
          <Button
            key={option.id}
            variant={value === option.id ? "default" : "outline"}
            aria-pressed={value === option.id}
            onClick={() => onSelect(option.id)}
          >
            {option.nom}
          </Button>
        ))}
      </div>
    </div>
  );
}

function CouleurEtiquettePicker({
  value,
  onSelect,
}: {
  value: FondId;
  onSelect: (value: FondId) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Couleur de l'étiquette</p>
      <div className="flex flex-wrap gap-3">
        {couleurs.map((option) => (
          <Button
            key={option.id}
            size="icon"
            variant="outline"
            aria-label={`Étiquette ${option.nom}`}
            title={option.nom}
            aria-pressed={value === option.id}
            onClick={() => onSelect(option.id)}
            className={`${fonds[option.id]} ${
              value === option.id ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
            }`}
          >
            <span className="sr-only">{option.nom}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

function EncrePicker({ value, onSelect }: { value: EncreId; onSelect: (value: EncreId) => void }) {
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Couleur de l'écriture</p>
      <div className="flex flex-wrap gap-3">
        {encres.map((option) => (
          <Button
            key={option.id}
            size="icon"
            variant="outline"
            aria-label={`Écriture ${option.nom}`}
            title={option.nom}
            aria-pressed={value === option.id}
            onClick={() => onSelect(option.id)}
            className={`${swatches[option.id]} ${
              value === option.id ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
            }`}
          >
            <span className="sr-only">{option.nom}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

function PolicePicker({
  value,
  onSelect,
}: {
  value: PoliceId;
  onSelect: (value: PoliceId) => void;
}) {
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Style d'écriture</p>
      <div className="flex flex-wrap gap-3">
        {polices.map((option) => (
          <Button
            key={option.id}
            variant={value === option.id ? "default" : "outline"}
            aria-pressed={value === option.id}
            onClick={() => onSelect(option.id)}
            className={`label-${option.id}`}
          >
            {option.nom}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function EtiquetteStep({ creation }: { creation: CreationState }) {
  const {
    nom,
    setNom,
    texte,
    setTexte,
    formeEtiquette,
    setFormeEtiquette,
    couleur,
    selectionneCouleur,
    encre,
    selectionneEncre,
    police,
    setPolice,
  } = creation;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl">3. Votre étiquette</h2>
      <ChampEtiquette
        id="nom-parfum"
        label="Nom du parfum"
        placeholder="Mon Essence"
        value={nom}
        onChange={setNom}
      />
      <ChampEtiquette
        id="texte-etiquette"
        label="Texte de l'étiquette"
        placeholder="Une dédicace, un souvenir…"
        value={texte}
        onChange={setTexte}
      />
      <FormeEtiquettePicker value={formeEtiquette} onSelect={setFormeEtiquette} />
      <CouleurEtiquettePicker value={couleur} onSelect={selectionneCouleur} />
      <EncrePicker value={encre} onSelect={selectionneEncre} />
      <PolicePicker value={police} onSelect={setPolice} />
    </div>
  );
}
