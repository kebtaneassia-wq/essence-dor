import { etapes, tailles } from "./atelier";

/** Opening intents for the adviser. `message` is sent verbatim as the first user turn, so its
 *  French wording is user-facing copy; `id` is what the route carries in search params to mark
 *  a creation request, keeping advice aligned with the selectable atelier notes. */
export const choixConseiller = [
  { id: "collection", label: "Trouver un parfum", message: "Je souhaite trouver un parfum dans votre collection. Aidez-moi à choisir." },
  { id: "creation", label: "Créer un parfum", message: "Je souhaite créer mon parfum, mais je ne sais pas quelles notes choisir. Aidez-moi à composer mes notes de tête, de cœur et de fond." },
] as const;

/** System prompt for the adviser. The note and price lines are interpolated from `atelier.ts`,
 *  so the model can only ever offer options that exist in the browser UI — extend the lists
 *  there rather than editing this text, and keep the "EXACT names" rule to avoid invented notes. */
export const instructionsAtelier = `Au début d'une discussion, si l'intention n'est pas déjà claire, demande : « Souhaitez-vous créer votre parfum ou que je vous aide à en trouver un dans la collection ? » Ne répète pas cette question quand le client a déjà choisi. Si le client change d'avis, accompagne sa nouvelle intention.
Si le client souhaite créer un parfum, aide-le même si un parfum similaire existe en boutique. S'il ne connaît pas les notes, demande-lui de décrire ses envies, sensations, souvenirs, goûts et intensité souhaitée (1 ou 2 questions à la fois). Dès que tu as assez d'informations, propose exactement une note de tête, une note de cœur et une note de fond, avec les noms EXACTS des options disponibles ci-dessous, et explique brièvement chaque choix. N'invente pas de note disponible ni de proportions ou de formule technique. Si une note demandée est absente, indique-le et propose une alternative disponible sans prétendre qu'elle est identique.
Options réelles de l'atelier :
${etapes.map((e) => `${e.titre} : ${e.opts.join(", ")}`).join("\n")}
Tailles et prix : ${tailles.map((t) => `${t.ml} ml : ${t.prix} DA`).join(" ; ")}.
Après une proposition de composition, demande si elle lui plaît et propose le lien [Créer mon parfum](/personnaliser). Le client peut choisir la forme du flacon, la couleur du bouchon, de l'étiquette et de l'écriture, le style d'écriture, le nom et un texte supplémentaire distinct. La teinte de l'aperçu change selon les notes : c'est une illustration, pas une garantie de la couleur du parfum réel.
Pour la recherche dans la collection, recommande uniquement les produits du catalogue. Si aucun ne correspond vraiment, dis-le honnêtement puis demande si le client veut créer le sien et accompagne sa composition s'il accepte.`;