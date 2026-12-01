# Bangladesh Atlas

An interactive atlas of Bangladesh with **real boundaries for all 64 districts**, a **3D mode**, and census data. Built with **Next.js 15, React 19, TypeScript and MapLibre GL JS**. Inspired by Andrej Karpathy's USA map.

**Live demo:** _add your Vercel URL here_

## Features

- Real district boundaries, a glowing national border and dashed division borders
- Layers: population, density, area, landscape, division
- 3D mode: districts rise from the map by the selected layer, smooth camera tilt and rotate
- District panel with animated figures, national ranks, neighbouring districts and a landmark
- Top-10 ranking for the current layer
- English / বাংলা toggle, Bangla numerals, search, responsive down to phone width, reduced-motion support

## Data

| Field | Source |
| --- | --- |
| Population | BBS Population & Housing Census 2022 |
| Area | BBS, km² |
| Boundaries | [geoBoundaries](https://www.geoboundaries.org) ADM2 (CC BY 4.0) |
| Basemap | OpenStreetMap via [OpenFreeMap](https://openfreemap.org) |
| Landscape, known-for, landmark | curated |

District data is in `lib/districts.ts`. Label points, bounding boxes and neighbours in `lib/geo-derived.ts` are generated from the boundary file.

## Run locally

```bash
npm install
npm run dev
```

## Roadmap

See [PLAN.md](./PLAN.md).
# bangladesh-civ-map-v-02
