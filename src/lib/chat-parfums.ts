import { parfums } from "./parfums";

/** Same accent/apostrophe folding as the collection search, plus whitespace collapse, so a name typed
 *  with or without accents still matches. */
function normaliser(texte: string) {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr-FR").replace(/[’‘']/g, "'").replace(/\s+/g, " ");
}

/** Resolve only complete catalog names, including transcripts saved before cards existed. */
export function parfumsDansMessage(texte: string) {
  const message = normaliser(texte);
  return parfums.flatMap((p) => {
    const nom = normaliser(p.nom);
    // Names carry apostrophes and parentheses, so escape before embedding them in the regex.
    const escaped = nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // Word-boundary lookarounds stop a short name matching inside a longer one, so "Rose d'Or"
    // cannot light up within another perfume's name.
    const match = new RegExp(`(?:^|[^a-z0-9])(${escaped})(?=$|[^a-z0-9])`).exec(message);
    return match ? [{ p, position: match.index, longueur: nom.length }] : [];
  }).filter((match, _, matches) => !matches.some((other) => other.position === match.position && other.longueur > match.longueur))
    // Same-position ties keep only the longest name; order follows reading position in the message.
    .sort((a, b) => a.position - b.position).map(({ p }) => p);
}