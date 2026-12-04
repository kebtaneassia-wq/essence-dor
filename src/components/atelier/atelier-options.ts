import rectangle from "@/assets/flacon-rectangle.jpg";
import rond from "@/assets/flacon-rond.jpg";
import ovale from "@/assets/flacon-ovale.jpg";
import facettes from "@/assets/flacon-facettes.jpg";

// Presentation-layer photo mapping lives here only: each bottle shape points at a distinct
// photograph, so lib/atelier and the adviser server stay free of image imports.
export const photos = { rectangle, rond, ovale, facettes };
export type FormeId = keyof typeof photos;

// Tailwind needs the full class names statically, hence explicit id→utility maps instead
// of string interpolation.
export const fonds = {
  ivoire: "bg-label-pearl",
  rose: "bg-label-rose",
  sauge: "bg-label-sage",
  noir: "bg-label-dark",
  lavande: "bg-label-lavender",
  bleu: "bg-label-blue",
  bordeaux: "bg-label-bordeaux",
  emeraude: "bg-label-emeraude",
  sable: "bg-label-sable",
  terracotta: "bg-label-terracotta",
  creme: "bg-label-creme",
  menthe: "bg-label-menthe",
  prune: "bg-label-prune",
  marine: "bg-label-marine",
  corail: "bg-label-corail",
  taupe: "bg-label-taupe",
};
export type FondId = keyof typeof fonds;

// Ink must stay legible against these label grounds; the pairings are enforced in both
// directions by the couleur/encre handlers in atelier-state.ts.
export const fondsSombres = new Set(["noir", "bordeaux", "emeraude", "marine", "prune"]);

export const verreSwatches: Record<string, string> = {
  transparent: "bg-card",
  dore: "glass-dore",
  rose: "glass-rose",
  fume: "glass-fume",
  bleu: "glass-bleu",
  vert: "glass-vert",
  violet: "glass-violet",
  ambre: "glass-ambre",
};

export const textes = {
  charbon: "text-ink-charcoal",
  or: "text-ink-gold",
  clair: "text-ink-light",
};
export type EncreId = keyof typeof textes;

export const swatches = {
  charbon: "bg-ink-charcoal",
  or: "bg-ink-gold",
  clair: "bg-ink-light",
};
