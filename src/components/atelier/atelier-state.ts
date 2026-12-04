import { useCallback, useMemo, useState } from "react";
import {
  bouchons,
  couleurs,
  encres,
  etapes,
  formes,
  formesEtiquette,
  messageCommande,
  polices,
  tailles,
  verres,
} from "@/lib/atelier";
import { fondsSombres, type EncreId, type FondId, type FormeId } from "./atelier-options";

export type Taille = (typeof tailles)[number];
export type EtiquetteFormeId = (typeof formesEtiquette)[number]["id"];
export type BouchonId = (typeof bouchons)[number]["id"];
export type VerreId = (typeof verres)[number]["id"];
export type PoliceId = (typeof polices)[number]["id"];

type EtatNotes = {
  notes: Record<string, string>;
  setNote: (key: string, note: string) => void;
  complet: boolean;
};

type EtatFlacon = {
  taille: Taille;
  setTaille: (taille: Taille) => void;
  forme: FormeId;
  setForme: (forme: FormeId) => void;
  bouchon: BouchonId;
  setBouchon: (bouchon: BouchonId) => void;
  verre: VerreId;
  setVerre: (verre: VerreId) => void;
};

type EtatEtiquette = {
  couleur: FondId;
  selectionneCouleur: (couleur: FondId) => void;
  formeEtiquette: EtiquetteFormeId;
  setFormeEtiquette: (formeEtiquette: EtiquetteFormeId) => void;
  encre: EncreId;
  selectionneEncre: (encre: EncreId) => void;
  police: PoliceId;
  setPolice: (police: PoliceId) => void;
};

type EtatNommage = {
  nom: string;
  setNom: (nom: string) => void;
  texte: string;
  setTexte: (texte: string) => void;
};

type CommandeEntree = Omit<EtatNotes, "setNote" | "complet"> &
  Pick<EtatFlacon, "taille" | "forme" | "bouchon" | "verre"> &
  Pick<EtatEtiquette, "couleur" | "formeEtiquette" | "encre" | "police"> &
  Pick<EtatNommage, "nom" | "texte">;

/** State shared by the atelier sections, summary and preview. Splitting it into small hooks keeps
 *  each section responsible for one editing task while still feeding one creation state. */
export type CreationState = EtatNotes &
  EtatFlacon &
  EtatEtiquette &
  EtatNommage & {
    lienCommande: string;
  };

/** Option lists use ids for styling/state and French labels for customers; this helper keeps that
 *  lookup in one place so a renamed id cannot silently leak into the WhatsApp order text. */
function nomOption(opts: readonly { id: string; nom: string }[], id: string) {
  return opts.find((opt) => opt.id === id)?.nom ?? id;
}

/** The WhatsApp text is the order record, so every selected bottle, glass, cap and label option
 *  is mapped back to its display name here; size prices remain exactly as defined in lib/atelier. */
function commandeDepuisEtat(etat: CommandeEntree) {
  return `https://wa.me/?text=${encodeURIComponent(
    messageCommande({
      notes: etat.notes,
      ml: etat.taille.ml,
      prix: etat.taille.prix,
      nom: etat.nom,
      forme: nomOption(formes, etat.forme),
      verre: nomOption(verres, etat.verre),
      etiquette: nomOption(couleurs, etat.couleur),
      etiquetteForme: nomOption(formesEtiquette, etat.formeEtiquette),
      encre: nomOption(encres, etat.encre),
      police: nomOption(polices, etat.police),
      texte: etat.texte,
      bouchon: nomOption(bouchons, etat.bouchon),
    }),
  )}`;
}

/** Dark label grounds need light ink and vice versa. Selecting one control may adjust the other,
 *  but "or" remains independent because it stays legible against every label ground. */
function coupleEncrePourFond(couleur: FondId, encre: EncreId): EncreId {
  if (fondsSombres.has(couleur)) return encre === "charbon" ? "clair" : encre;
  return encre === "clair" ? "charbon" : encre;
}

function fondPourEncre(encre: EncreId, couleur: FondId): FondId {
  if (encre === "clair") return "noir";
  if (encre === "charbon" && fondsSombres.has(couleur)) return "ivoire";
  return couleur;
}

function useNotesEtat(): EtatNotes {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const setNote = useCallback((key: string, note: string) => {
    setNotes((prev) => ({ ...prev, [key]: note }));
  }, []);
  const complet = useMemo(() => etapes.every((etape) => notes[etape.key]), [notes]);

  return { notes, setNote, complet };
}

function useFlaconEtat(): EtatFlacon {
  const [taille, setTaille] = useState<Taille>(tailles[1] ?? { ml: 50, prix: 6900 });
  const [forme, setForme] = useState<FormeId>("rectangle");
  const [bouchon, setBouchon] = useState<BouchonId>("or");
  const [verre, setVerre] = useState<VerreId>("transparent");

  return { taille, setTaille, forme, setForme, bouchon, setBouchon, verre, setVerre };
}

function useEtiquetteEtat(): EtatEtiquette {
  const [couleur, setCouleur] = useState<FondId>("ivoire");
  const [formeEtiquette, setFormeEtiquette] = useState<EtiquetteFormeId>("rectangle");
  const [encre, setEncre] = useState<EncreId>("charbon");
  const [police, setPolice] = useState<PoliceId>("classique");
  const selectionneCouleur = useCallback((id: FondId) => {
    setCouleur(id);
    setEncre((current) => coupleEncrePourFond(id, current));
  }, []);
  const selectionneEncre = useCallback((id: EncreId) => {
    setEncre(id);
    setCouleur((current) => fondPourEncre(id, current));
  }, []);

  return {
    couleur,
    selectionneCouleur,
    formeEtiquette,
    setFormeEtiquette,
    encre,
    selectionneEncre,
    police,
    setPolice,
  };
}

function useNommageEtat(): EtatNommage {
  const [nom, setNom] = useState("");
  const [texte, setTexte] = useState("");

  return { nom, setNom, texte, setTexte };
}

function useLienCommande(etat: CommandeEntree) {
  const {
    notes,
    taille,
    nom,
    forme,
    bouchon,
    verre,
    couleur,
    formeEtiquette,
    encre,
    police,
    texte,
  } = etat;

  return useMemo(
    () =>
      commandeDepuisEtat({
        notes,
        taille,
        nom,
        forme,
        bouchon,
        verre,
        couleur,
        formeEtiquette,
        encre,
        police,
        texte,
      }),
    [notes, taille, nom, forme, bouchon, verre, couleur, formeEtiquette, encre, police, texte],
  );
}

export function useAtelierCreation(): CreationState {
  const notes = useNotesEtat();
  const flacon = useFlaconEtat();
  const etiquette = useEtiquetteEtat();
  const nommage = useNommageEtat();
  const lienCommande = useLienCommande({
    notes: notes.notes,
    taille: flacon.taille,
    nom: nommage.nom,
    forme: flacon.forme,
    bouchon: flacon.bouchon,
    verre: flacon.verre,
    couleur: etiquette.couleur,
    formeEtiquette: etiquette.formeEtiquette,
    encre: etiquette.encre,
    police: etiquette.police,
    texte: nommage.texte,
  });

  return { ...notes, ...flacon, ...etiquette, ...nommage, lienCommande };
}
