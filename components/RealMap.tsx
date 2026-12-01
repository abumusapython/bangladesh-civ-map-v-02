"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, {
  type ExpressionSpecification,
  type Map as MlMap,
  type Marker,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { districts } from "@/lib/districts";
import { geoDerived } from "@/lib/geo-derived";
import {
  LayerId,
  Lang,
  districtColor,
  isNumeric,
  normalized,
} from "@/lib/game";

// Free vector basemap, no API key (https://openfreemap.org). Falls back to a plain dark background if it can't load.
const BASEMAP = "https://tiles.openfreemap.org/styles/dark";
const FALLBACK_STYLE = {
  version: 8 as const,
  sources: {},
  layers: [
    {
      id: "bg",
      type: "background" as const,
      paint: { "background-color": "#0b1a26" },
    },
  ],
};

const BD_BOUNDS: [[number, number], [number, number]] = [
  [87.9, 20.5],
  [92.8, 26.7],
];
const MAX_EXTRUSION_M = 70_000;

interface Props {
  layerId: LayerId;
  lang: Lang;
  selectedId: string | null;
  mode3d: boolean;
  onSelect: (id: string | null) => void;
  onHover: (id: string | null) => void;
}

const colorExpr = (layerId: LayerId): ExpressionSpecification => {
  const e: unknown[] = ["match", ["get", "id"]];
  for (const d of districts) e.push(d.id, districtColor(layerId, d));
  e.push("#2a3d50");
  return e as ExpressionSpecification;
};

const heightExpr = (layerId: LayerId, k: number): ExpressionSpecification => {
  const e: unknown[] = ["match", ["get", "id"]];
  for (const d of districts) {
    // Numeric layers: height follows the same normalised value that drives the colour. Others: flat, gentle relief.
    const t = isNumeric(layerId) ? normalized(layerId, d) : 0.35;
    e.push(d.id, (4_000 + t * MAX_EXTRUSION_M) * k);
  }
  e.push(0);
  return e as ExpressionSpecification;
};

const emptyPadding = () => {
  const wide = typeof window !== "undefined" && window.innerWidth > 980;
  return { top: 40, bottom: wide ? 40 : 120, left: 30, right: wide ? 30 : 30 };
};

export default function RealMap({
  layerId,
  lang,
  selectedId,
  mode3d,
  onSelect,
  onHover,
}: Props) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const markers = useRef<Map<string, { m: Marker; el: HTMLElement }>>(
    new Map(),
  );
  const ready = useRef(false);
  const lastError = useRef("");
  const heightK = useRef(0);
  const raf = useRef(0);
  const hoverId = useRef<string | null>(null);
  const prevSel = useRef<string | null>(null);
  const prevNb = useRef<string[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  // Latest props for use inside map callbacks.
  const live = useRef({ layerId, lang, selectedId, mode3d, onSelect, onHover });
  live.current = { layerId, lang, selectedId, mode3d, onSelect, onHover };

  // ---- create the map once ----
  useEffect(() => {
    if (!box.current) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const map = new maplibregl.Map({
      container: box.current,
      style: BASEMAP,
      bounds: BD_BOUNDS,
      fitBoundsOptions: { padding: emptyPadding() },
      maxPitch: 70,
      minZoom: 5,
      attributionControl: false,
      dragRotate: true,
    });
    mapRef.current = map;
    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      "top-left",
    );
    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution:
          'Boundaries © <a href="https://www.geoboundaries.org" target="_blank" rel="noreferrer">geoBoundaries</a> (CC BY 4.0)',
      }),
      "bottom-right",
    );

    let failedOnce = false;
    map.on("error", (e) => {
      console.error("[atlas map]", e?.error ?? e);
      lastError.current = String(
        e?.error?.message ?? e?.error ?? "unknown error",
      );
      // A broken basemap must not take the district layers down with it.
      if (
        !ready.current &&
        !failedOnce &&
        /style|tiles\.openfreemap/i.test(
          String(e?.error?.message ?? e?.error ?? ""),
        )
      ) {
        failedOnce = true;
        map.setStyle(FALLBACK_STYLE as never);
      }
    });

    const build = () => {
      if (map.getSource("districts")) return;
      map.addSource("districts", {
        type: "geojson",
        data: "/data/districts.geojson",
        promoteId: "id",
      });
      map.addSource("borders", {
        type: "geojson",
        data: "/data/borders.geojson",
      });

      const first = map.getStyle().layers?.find((l) => l.type === "symbol")?.id;

      map.addLayer(
        {
          id: "d-fill",
          type: "fill",
          source: "districts",
          paint: {
            "fill-color": colorExpr(live.current.layerId),
            "fill-color-transition": { duration: 700 },
            "fill-opacity": [
              "case",
              ["boolean", ["feature-state", "selected"], false],
              0.95,
              ["boolean", ["feature-state", "hover"], false],
              0.9,
              ["boolean", ["feature-state", "nb"], false],
              0.82,
              0.7,
            ],
          },
        },
        first,
      );
      map.addLayer(
        {
          id: "d-3d",
          type: "fill-extrusion",
          source: "districts",
          layout: { visibility: "none" },
          paint: {
            "fill-extrusion-color": colorExpr(live.current.layerId),
            "fill-extrusion-color-transition": { duration: 700 },
            "fill-extrusion-height": heightExpr(live.current.layerId, 0),
            "fill-extrusion-opacity": 0.92,
          },
        },
        first,
      );
      map.addLayer({
        id: "d-line",
        type: "line",
        source: "districts",
        paint: {
          "line-color": [
            "case",
            ["boolean", ["feature-state", "selected"], false],
            "#ffe08a",
            ["boolean", ["feature-state", "hover"], false],
            "#ffffff",
            "rgba(255,255,255,0.28)",
          ],
          "line-width": [
            "case",
            ["boolean", ["feature-state", "selected"], false],
            3,
            ["boolean", ["feature-state", "hover"], false],
            2,
            0.6,
          ],
        },
      });
      map.addLayer({
        id: "div-line",
        type: "line",
        source: "borders",
        filter: ["==", ["get", "kind"], "division"],
        paint: {
          "line-color": "#f1e9d2",
          "line-width": 1.8,
          "line-opacity": 0.75,
          "line-dasharray": [2, 1.2],
        },
      });
      map.addLayer({
        id: "country-glow",
        type: "line",
        source: "borders",
        filter: ["==", ["get", "kind"], "country"],
        paint: {
          "line-color": "#e8c46a",
          "line-width": 9,
          "line-blur": 8,
          "line-opacity": 0.45,
        },
      });
      map.addLayer({
        id: "country-line",
        type: "line",
        source: "borders",
        filter: ["==", ["get", "kind"], "country"],
        paint: { "line-color": "#ffd978", "line-width": 2.4 },
      });

      // ---- interaction ----
      const setHover = (id: string | null) => {
        if (hoverId.current === id) return;
        if (hoverId.current)
          map.setFeatureState(
            { source: "districts", id: hoverId.current },
            { hover: false },
          );
        hoverId.current = id;
        if (id)
          map.setFeatureState({ source: "districts", id }, { hover: true });
        map.getCanvas().style.cursor = id ? "pointer" : "";
        live.current.onHover(id);
      };
      const hitLayer = () => (live.current.mode3d ? "d-3d" : "d-fill");
      map.on("mousemove", (e) => {
        const f = map.queryRenderedFeatures(e.point, {
          layers: [hitLayer()],
        })[0];
        setHover((f?.properties?.id as string) ?? null);
      });
      map.on("mouseout", () => setHover(null));
      map.on("click", (e) => {
        const f = map.queryRenderedFeatures(e.point, {
          layers: [hitLayer()],
        })[0];
        live.current.onSelect((f?.properties?.id as string) ?? null);
      });

      // ---- name labels as HTML markers (supports Bangla script without map glyph files) ----
      for (const d of districts) {
        const g = geoDerived[d.name];
        if (!g) continue;
        const el = document.createElement("div");
        el.className = "dlabel";
        el.textContent = d.name;
        const m = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat(g.label)
          .addTo(map);
        markers.current.set(d.id, { m, el });
      }
      const syncLabels = () => {
        const z = map.getZoom();
        const el = box.current;
        if (!el) return;
        el.dataset.zoom = z < 6.2 ? "far" : z < 7.3 ? "mid" : "near";
      };
      map.on("zoom", syncLabels);
      syncLabels();

      ready.current = true;
      setStatus("ready");
      applyAll();
      // Intro: reveal the map with a gentle tilt-in (skipped when the user prefers reduced motion).
      if (!reduce) {
        map.jumpTo({ pitch: 0, bearing: 0 });
        map.easeTo({ pitch: 18, bearing: -4, duration: 1800 });
        setTimeout(
          () =>
            ready.current &&
            !live.current.mode3d &&
            mapRef.current?.easeTo({ pitch: 0, bearing: 0, duration: 1200 }),
          2200,
        );
      }
    };

    const applyAll = () => {
      applyLayer();
      applyMode(false);
      applySelection();
      applyLang();
    };

    // style (re)loaded: rebuild layers
    map.on("style.load", () => {
      ready.current = false;
      markers.current.forEach(({ m }) => m.remove());
      markers.current.clear();
      build();
    });
    map.on("load", () => {
      if (!ready.current) build();
    });

    const t = setTimeout(
      () => !ready.current && setStatus((s) => (s === "loading" ? "error" : s)),
      20000,
    );

    // Functions below are hoisted via closures stored on the ref so the effects further down can reuse them.
    function applyLayer() {
      if (!map.getLayer("d-fill")) return;
      const c = colorExpr(live.current.layerId);
      map.setPaintProperty("d-fill", "fill-color", c);
      map.setPaintProperty("d-3d", "fill-extrusion-color", c);
      map.setPaintProperty(
        "d-3d",
        "fill-extrusion-height",
        heightExpr(live.current.layerId, heightK.current),
      );
    }
    function applyMode(animate: boolean) {
      if (!map.getLayer("d-fill")) return;
      cancelAnimationFrame(raf.current);
      const on = live.current.mode3d;
      const target = on ? 1 : 0;
      const reduceNow = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (on) {
        map.setLayoutProperty("d-3d", "visibility", "visible");
        map.setLayoutProperty("d-fill", "visibility", "none");
      }
      map.easeTo({
        pitch: on ? 58 : 0,
        bearing: on ? -22 : 0,
        duration: reduceNow ? 0 : 1400,
      });
      const from = heightK.current;
      const start = performance.now();
      const dur = reduceNow || !animate ? 1 : 1300;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        heightK.current = from + (target - from) * eased;
        map.setPaintProperty(
          "d-3d",
          "fill-extrusion-height",
          heightExpr(live.current.layerId, heightK.current),
        );
        if (p < 1) raf.current = requestAnimationFrame(tick);
        else if (!on) {
          map.setLayoutProperty("d-3d", "visibility", "none");
          map.setLayoutProperty("d-fill", "visibility", "visible");
        }
      };
      raf.current = requestAnimationFrame(tick);
    }
    function applySelection() {
      if (!map.getSource("districts")) return;
      const id = live.current.selectedId;
      if (prevSel.current)
        map.setFeatureState(
          { source: "districts", id: prevSel.current },
          { selected: false },
        );
      prevNb.current.forEach((n) =>
        map.setFeatureState({ source: "districts", id: n }, { nb: false }),
      );
      prevNb.current = [];
      prevSel.current = id;
      markers.current.forEach(({ el }, k) =>
        el.classList.toggle("sel", k === id),
      );
      if (!id) return;
      map.setFeatureState({ source: "districts", id }, { selected: true });
      const d = districts.find((x) => x.id === id)!;
      const g = geoDerived[d.name];
      const nbs = (g?.neighbors ?? [])
        .map((n) => districts.find((x) => x.name === n)?.id)
        .filter(Boolean) as string[];
      nbs.forEach((n) =>
        map.setFeatureState({ source: "districts", id: n }, { nb: true }),
      );
      prevNb.current = nbs;
      if (g) {
        const [w, s, e, n] = g.bbox;
        const wide = window.innerWidth > 980;
        map.fitBounds(
          [
            [w, s],
            [e, n],
          ],
          {
            padding: wide
              ? { top: 60, bottom: 60, left: 60, right: 60 }
              : { top: 60, bottom: 260, left: 30, right: 30 },
            maxZoom: 9,
            duration: 1100,
            pitch: live.current.mode3d ? 58 : 0,
          },
        );
      }
    }
    function applyLang() {
      markers.current.forEach(({ el }, k) => {
        const d = districts.find((x) => x.id === k)!;
        el.textContent = live.current.lang === "bn" ? d.nameBn : d.name;
      });
    }
    (map as unknown as { _apply: object })._apply = {
      applyLayer,
      applyMode,
      applySelection,
      applyLang,
    };

    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf.current);
      ready.current = false;
      markers.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const apply = () =>
    (
      mapRef.current as unknown as {
        _apply?: Record<string, (a?: boolean) => void>;
      } | null
    )?._apply;

  useEffect(() => {
    if (ready.current) apply()?.applyLayer();
  }, [layerId]);
  useEffect(() => {
    if (ready.current) apply()?.applyMode(true);
  }, [mode3d]);
  useEffect(() => {
    if (ready.current) apply()?.applySelection();
  }, [selectedId]);
  useEffect(() => {
    if (ready.current) apply()?.applyLang();
  }, [lang]);

  return (
    <div className="mapwrap">
      <div
        ref={box}
        className="maplibre"
        data-zoom="far"
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />
      {status === "loading" && (
        <div className="map-status">
          <span className="spinner" />{" "}
          {lang === "bn" ? "ম্যাপ লোড হচ্ছে…" : "Loading map…"}
        </div>
      )}
      {status === "error" && (
        <div className="map-status err">
          {lang === "bn"
            ? "ম্যাপ লোড হয়নি। ইন্টারনেট দেখে পেজ রিফ্রেশ করুন।"
            : "The map didn't load. Check your connection and refresh."}
          {lastError.current && <small>{lastError.current}</small>}
        </div>
      )}
    </div>
  );
}
