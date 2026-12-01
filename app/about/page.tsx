import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Data & sources · Bangladesh Atlas" };

export default function About() {
  return (
    <main className="about">
      <p>
        <Link href="/">← Back to the map</Link>
      </p>
      <h1>Data &amp; sources</h1>
      <p>
        An interactive atlas of Bangladesh. Each of the 64 districts is drawn with its real boundary and coloured, or
        raised in 3D, by the layer you pick.
      </p>

      <h2>What is real data</h2>
      <ul>
        <li>
          <b>Population</b>: Bangladesh Bureau of Statistics (BBS), Population &amp; Housing Census 2022, enumerated
          district figures.
        </li>
        <li>
          <b>Area</b>: district area in km², BBS.
        </li>
        <li>
          <b>Density</b>: population ÷ area, calculated in the app.
        </li>
        <li>
          <b>City size</b>: √(population ÷ 100,000), rounded. A game-style number computed directly from population.
        </li>
      </ul>

      <h2>What is curated or game flavour</h2>
      <ul>
        <li>
          <b>Terrain</b>: each district gets one dominant landscape type (delta plains, chars, haor, tea hills, hill
          tracts, coast, mangrove, Barind tract, metropolis). Real districts mix several.
        </li>
        <li>
          <b>Known for</b> and <b>Wonders</b> are short hand-written notes on well-known places.
        </li>
        <li>
          <b>Boundaries</b>: geoBoundaries ADM2 (simplified), CC BY 4.0. Division and country borders are derived from
          the district shapes. Label positions and neighbouring districts are computed from the same file.
        </li>
        <li>
          <b>Basemap</b>: OpenStreetMap data served by OpenFreeMap.
        </li>
      </ul>

      <h2>Built with</h2>
      <p>Next.js (App Router), React, TypeScript and MapLibre GL JS. 3D mode uses MapLibre fill-extrusion.</p>
    </main>
  );
}
