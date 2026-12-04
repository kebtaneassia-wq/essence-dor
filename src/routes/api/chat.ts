import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, type UIMessage } from "ai";
import { createChatCall } from "@/server/ai/chat";
import { parfums, familles, formatPrix } from "@/lib/parfums";
import { instructionsAtelier } from "@/lib/conseiller";

// Flattened into the system prompt once at module load: this route is server-only,
// so the catalogue text is not duplicated into a client bundle.
const catalogue = parfums
  .map(
    (p) =>
      `- ${p.nom} (${familles[p.famille]}, ${p.genre}) : ${p.notes}. ${p.description} Prix : ${formatPrix(p.prix)}`,
  )
  .join("\n");

const instructions = `Tu es "Ambre", la conseillère parfum de la boutique Essence d'Or. Réponds toujours en français (ou dans la langue du client), avec élégance, chaleur et concision.
Ton rôle : aider le client à trouver le parfum qui lui convient. Pose 1 ou 2 questions à la fois (occasion, saison, notes aimées, intensité, pour qui, budget).
Recommande UNIQUEMENT des parfums du catalogue ci-dessous, en expliquant pourquoi ils correspondent. N'invente jamais de produit.
${instructionsAtelier}

Catalogue :
${catalogue}`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Env is read per request rather than inlined at build time, so a key added after
        // the bundle exists still takes effect. Trimmed defensively against stray whitespace.
        const apiKey = process.env["AI_API_KEY"]?.trim();
        if (!apiKey) {
          // Translated into a human-readable French 500 rather than surfacing an SDK
          // auth error: this text is shown directly in the chat window.
          return new Response(
            "Configuration IA manquante : définissez AI_API_KEY dans .env.local.",
            {
              status: 500,
            },
          );
        }
        const body = (await request.json()) as { messages?: UIMessage[]; mode?: string };
        if (!Array.isArray(body.messages)) return new Response("Requête invalide", { status: 400 });
        return createChatCall(
          request,
          {
            // Defaults point at OpenAI; AI_BASE_URL lets a self-hosted/compatible
            // gateway override it without code changes, and AI_MODEL selects the
            // deployment name that gateway expects.
            baseURL: process.env["AI_BASE_URL"]?.trim() || "https://api.openai.com/v1",
            apiKey,
            model: process.env["AI_MODEL"]?.trim() || "gpt-4o-mini",
          },
          await convertToModelMessages(body.messages),
          // The atelier arrives with ?mode=creation: without this addendum Ambre
          // re-asks whether the client wants collection suggestions they already declined.
          instructions +
            (body.mode === "creation"
              ? "\nLe client vient de l'atelier et a choisi de créer son parfum. Demande ses envies pour proposer les trois notes adaptées, sans demander à nouveau s'il veut chercher dans la collection."
              : ""),
        );
      },
    },
  },
});
