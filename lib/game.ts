import { District, Division, Terrain, density, districts } from "./districts";

export type Lang = "en" | "bn";

export interface TerrainInfo {
  label: string;
  labelBn: string;
  color: string;
}

// Dominant landscape per district (curated classification, see /about).
export const terrains: Record<Terrain, TerrainInfo> = {
  urban: { label: "Metropolis", labelBn: "মহানগর", color: "#9aa3ad" },
  plains: { label: "Delta Plains", labelBn: "বদ্বীপ সমভূমি", color: "#7fae4a" },
  barind: { label: "Barind Tract", labelBn: "বরেন্দ্র ভূমি", color: "#c2703f" },
  char: { label: "River Chars", labelBn: "নদীর চর", color: "#d6c48d" },
  haor: { label: "Haor Wetland", labelBn: "হাওর", color: "#4aa3c4" },
  tea: { label: "Tea Hills", labelBn: "চা-পাহাড়", color: "#2f8a55" },
  hills: { label: "Hill Tracts", labelBn: "পার্বত্য অঞ্চল", color: "#8c6a42" },
  coastal: { label: "Coast", labelBn: "উপকূল", color: "#e3cf8e" },
  mangrove: { label: "Mangrove", labelBn: "ম্যানগ্রোভ", color: "#1f6b45" },
};

export const divisionColors: Record<Division, string> = {
  Dhaka: "#e0a63b",
  Chattogram: "#d9604c",
  Rajshahi: "#b07cc6",
  Khulna: "#3fa37a",
  Barishal: "#4b8fd6",
  Sylhet: "#2fb3a6",
  Rangpur: "#c9c24a",
  Mymensingh: "#e07fa4",
};

/** Civ-style city size from real population: roughly √(population / 100k). */
export const citySize = (d: District) => Math.max(1, Math.round(Math.sqrt(d.population / 100_000)));

export type LayerId = "population" | "density" | "area" | "terrain" | "division";
export type NumericLayerId = "population" | "density" | "area";

export interface Layer {
  id: LayerId;
  label: string;
  labelBn: string;
  value?: (d: District) => number;
  format?: (v: number, lang: Lang) => string;
}

export const formatNumber = (v: number, lang: Lang, digits = 0) =>
  new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US", { maximumFractionDigits: digits }).format(
    digits ? v : Math.round(v),
  );

export const formatCompact = (v: number, lang: Lang) =>
  new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v);

export const layers: Layer[] = [
  { id: "population", label: "Population", labelBn: "জনসংখ্যা", value: (d) => d.population, format: formatCompact },
  { id: "density", label: "Density", labelBn: "ঘনত্ব", value: density, format: (v, l) => `${formatNumber(v, l)}/km²` },
  { id: "area", label: "Area", labelBn: "আয়তন", value: (d) => d.areaKm2, format: (v, l) => `${formatNumber(v, l)} km²` },
  { id: "terrain", label: "Landscape", labelBn: "ভূপ্রকৃতি" },
  { id: "division", label: "Division", labelBn: "বিভাগ" },
];

export const isNumeric = (id: LayerId): id is NumericLayerId => id === "population" || id === "density" || id === "area";

// Sequential ramp (deep blue-green -> gold -> crimson) for numeric layers; reads well on a dark basemap.
export const rampStops = ["#1d3b4f", "#2f6f73", "#7fae4a", "#e8c46a", "#e0813d", "#c2352b"];

const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export function rampColor(t: number): string {
  const x = Math.min(1, Math.max(0, t)) * (rampStops.length - 1);
  const i = Math.min(rampStops.length - 2, Math.floor(x));
  const f = x - i;
  const a = hexToRgb(rampStops[i]);
  const b = hexToRgb(rampStops[i + 1]);
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

const getLayer = (id: LayerId) => layers.find((l) => l.id === id)!;

export function layerDomain(id: NumericLayerId): [number, number] {
  const vals = districts.map(getLayer(id).value!);
  return [Math.min(...vals), Math.max(...vals)];
}

/**
 * 0..1 position of a district on a numeric layer. Blends rank (so the 64 districts spread over the
 * whole colour ramp instead of Dhaka washing everything out) with the log value (so real gaps still show).
 */
export function normalized(id: NumericLayerId, d: District): number {
  const get = getLayer(id).value!;
  const v = get(d);
  const [lo, hi] = layerDomain(id);
  const below = districts.filter((x) => get(x) < v).length;
  const byRank = below / (districts.length - 1);
  const byLog = (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo));
  return 0.6 * byRank + 0.4 * byLog;
}

export function districtColor(id: LayerId, d: District): string {
  if (id === "terrain") return terrains[d.terrain].color;
  if (id === "division") return divisionColors[d.division];
  return rampColor(normalized(id, d));
}

/** Rank of a district (1 = highest) for a numeric getter. */
export function rankOf(d: District, get: (d: District) => number) {
  return [...districts].sort((a, b) => get(b) - get(a)).findIndex((x) => x.id === d.id) + 1;
}
