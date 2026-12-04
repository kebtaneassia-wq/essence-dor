/** Translate provider failures into advice that does not expose raw response details. */
export function chatErrorMessage(message: string): string {
  if (message.includes("Configuration IA manquante")) {
    return "La conseillère IA n'est pas configurée. Ajoutez AI_API_KEY dans .env.local.";
  }

  if (message.includes("402")) return "Crédits IA épuisés.";
  if (message.includes("429")) return "Trop de demandes, réessayez dans un instant.";

  return "Une erreur est survenue, réessayez.";
}
