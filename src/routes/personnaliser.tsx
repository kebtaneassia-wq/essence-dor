import { createFileRoute } from "@tanstack/react-router";
import { AtelierPreview } from "@/components/atelier/atelier-preview";
import { AtelierSummary } from "@/components/atelier/atelier-summary";
import { CompositionStep } from "@/components/atelier/composition-step";
import { EtiquetteStep } from "@/components/atelier/etiquette-step";
import { FlaconStep } from "@/components/atelier/flacon-step";
import { useAtelierCreation } from "@/components/atelier/atelier-state";

export const Route = createFileRoute("/personnaliser")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Créer mon parfum — Essence d'Or" },
      {
        name: "description",
        content:
          "Composez votre parfum et personnalisez sa bouteille, sa forme et son étiquette avec Essence d'Or.",
      },
      { property: "og:title", content: "Créer mon parfum — Essence d'Or" },
      {
        property: "og:description",
        content: "Des notes à l'étiquette : une fragrance et un flacon à votre image.",
      },
    ],
  }),
  component: Atelier,
});

// The route keeps only the page frame; each atelier section owns its own rendering task and
// shares one validated creation state, which matches the summary, preview and order message.
function Atelier() {
  const creation = useAtelierCreation();
  return (
    <section className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <p className="eyebrow">L'atelier</p>
      <h1 className="mt-3 text-4xl md:text-5xl">Créer mon parfum</h1>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <CompositionStep creation={creation} />
          <FlaconStep creation={creation} />
          <EtiquetteStep creation={creation} />
          <AtelierSummary creation={creation} />
        </div>
        <AtelierPreview creation={creation} />
      </div>
    </section>
  );
}
