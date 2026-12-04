import { fragrances } from "./fragrances";

/** Deduplicated, French-collated option list; the pyramid reuses catalog notes so an atelier
 *  selection always matches a real note name (and therefore a real catalog id). */
const trier = (notes: string[]) => [...new Set(notes)].sort((a, b) => a.localeCompare(b, "fr"));
/** The three composition stages. `key` is both the lookup key in Creation.notes and the label used
 *  when building the order text, so keys must stay stable; Rose/Jasmin/Vanille lead each stage. */
export const etapes = [
  { key: "tete", titre: "Note de tête", opts: trier([...fragrances.hesperide, ...fragrances.fruite, ...fragrances.aquatique, ...fragrances.frais, ...fragrances.epice, ...fragrances.aromatique, ...fragrances.vert]) },
  { key: "coeur", titre: "Note de cœur", opts: trier(["Rose", "Jasmin", ...fragrances.floral, ...fragrances.fruite, ...fragrances.epice, ...fragrances.aromatique, ...fragrances.vert]) },
  { key: "fond", titre: "Note de fond", opts: trier(["Vanille", ...fragrances.boise, ...fragrances.ambre, ...fragrances.musque, ...fragrances.cuir]) },
] as const;
/** Fixed bottle sizes in DA. Unlike the catalog's indicative prices these are confirmed, and they do
 *  not depend on the chosen notes — editing them changes every order total. */
export const tailles = [{ ml: 30, prix: 4500 }, { ml: 50, prix: 6900 }, { ml: 100, prix: 11500 }];
// Presentation-only choices below (form, glass, cap, label, ink, font): each is selected
// independently, so no option may imply or overwrite another in the preview or the order.
export const formes = [{ id: "rectangle", nom: "Rectangle" }, { id: "rond", nom: "Rond" }, { id: "ovale", nom: "Ovale" }, { id: "facettes", nom: "À facettes" }] as const;
export const couleurs = [{ id: "ivoire", nom: "Perle" }, { id: "creme", nom: "Crème" }, { id: "rose", nom: "Rose poudré" }, { id: "corail", nom: "Corail" }, { id: "sauge", nom: "Sauge" }, { id: "menthe", nom: "Menthe" }, { id: "lavande", nom: "Lavande" }, { id: "bleu", nom: "Bleu nuit" }, { id: "marine", nom: "Marine" }, { id: "bordeaux", nom: "Bordeaux" }, { id: "prune", nom: "Prune" }, { id: "emeraude", nom: "Émeraude" }, { id: "sable", nom: "Sable" }, { id: "taupe", nom: "Taupe" }, { id: "terracotta", nom: "Terracotta" }, { id: "noir", nom: "Noir" }] as const;
export const formesEtiquette = [{ id: "rectangle", nom: "Rectangle" }, { id: "ovale", nom: "Ovale" }, { id: "rond", nom: "Rond" }, { id: "blason", nom: "Blason" }] as const;
export const bouchons = [{ id: "or", nom: "Or" }, { id: "champagne", nom: "Champagne" }, { id: "bronze", nom: "Bronze" }, { id: "cuivre", nom: "Cuivre" }, { id: "argent", nom: "Argent" }, { id: "platine", nom: "Platine" }, { id: "nacre", nom: "Nacre" }, { id: "bordeaux", nom: "Bordeaux" }, { id: "rouge", nom: "Rouge" }, { id: "emeraude", nom: "Émeraude" }, { id: "violet", nom: "Violet" }, { id: "bleu", nom: "Bleu nuit" }, { id: "turquoise", nom: "Turquoise" }, { id: "noir", nom: "Noir" }, { id: "rose", nom: "Rose" }, { id: "sauge", nom: "Sauge" }] as const;
export const verres = [{ id: "transparent", nom: "Transparent" }, { id: "dore", nom: "Doré" }, { id: "rose", nom: "Rosé" }, { id: "fume", nom: "Fumé" }, { id: "bleu", nom: "Bleu" }, { id: "vert", nom: "Vert" }, { id: "violet", nom: "Violet" }, { id: "ambre", nom: "Ambré" }] as const;
/** Map a chosen note to a CSS liquid tint family — illustrative for the preview only, not a claim
 *  about the real juice color; unmatched notes fall back to "ambre". */
export function couleurNote(note?: string) {
  if (!note) return "neutre";
  if (["Rose", "Jasmin", ...fragrances.floral].includes(note)) return "floral";
  if (fragrances.fruite.includes(note)) return "fruite";
  if (fragrances.hesperide.includes(note)) return "agrume";
  if (fragrances.aquatique.includes(note)) return "marin";
  if ([...fragrances.frais, ...fragrances.aromatique, ...fragrances.vert].includes(note)) return "vert";
  if (fragrances.musque.includes(note)) return "poudre";
  return "ambre";
}
export const encres = [{ id: "charbon", nom: "Charbon" }, { id: "or", nom: "Or" }, { id: "clair", nom: "Clair" }] as const;
/** Label typography choices, applied independently of the label shape and text. */
export const polices = [{ id: "classique", nom: "Classique" }, { id: "moderne", nom: "Moderne" }, { id: "manuscrite", nom: "Manuscrite" }] as const;
/** State of one customized bottle. `notes` is keyed by `etapes[].key`; the optional fields are choices
 *  an older saved creation may not have made, so they fall back to defaults in the order text. */
export type Creation = { notes: Record<string, string>; ml: number; prix: number; nom: string; forme: string; verre?: string; etiquette: string; etiquetteForme?: string; encre: string; police: string; texte: string; bouchon?: string };
/** WhatsApp order text: every selectable option must appear here, since omitting one silently drops it. */
export function messageCommande(c: Creation) {
  return `Bonjour Essence d'Or, je souhaite commander mon parfum « ${c.nom || "Mon Essence"} » :\n${etapes.map((e) => `${e.titre} : ${c.notes[e.key] ?? "—"}`).join("\n")}\nFlacon : ${c.ml} ml — ${c.forme}, verre ${c.verre ?? "Transparent"}\nBouchon : ${c.bouchon ?? "Or"}\nÉtiquette : ${c.etiquette}, forme ${c.etiquetteForme ?? "Rectangle"}\nÉcriture : ${c.encre}, style ${c.police}\nTexte de l'étiquette : ${c.texte || "Sans texte supplémentaire"}\nPrix : ${c.prix} DA.`;
}