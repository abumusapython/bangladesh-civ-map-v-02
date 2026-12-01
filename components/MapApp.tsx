"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { District, districts, divisionsBn, density } from "@/lib/districts";
import { geoDerived } from "@/lib/geo-derived";
import {
  Lang,
  LayerId,
  citySize,
  divisionColors,
  formatCompact,
  formatNumber,
  isNumeric,
  layers,
  rampStops,
  rankOf,
  layerDomain,
  terrains,
} from "@/lib/game";

const RealMap = dynamic(() => import("./RealMap"), {
  ssr: false,
  loading: () => <div className="mapwrap" />,
});

const totalPop = districts.reduce((s, d) => s + d.population, 0);
const totalArea = districts.reduce((s, d) => s + d.areaKm2, 0);
const byId = (id: string) => districts.find((d) => d.id === id)!;
const byName = (n: string) => districts.find((d) => d.name === n);

const t = {
  title: { en: "Bangladesh Atlas", bn: "বাংলাদেশ অ্যাটলাস" },
  sub: { en: "64 districts · Census 2022 · interactive 2D / 3D", bn: "৬৪ জেলা · জনশুমারি ২০২২ · ২ডি / ৩ডি" },
  search: { en: "Find a district…", bn: "জেলা খুঁজুন…" },
  pop: { en: "Population", bn: "জনসংখ্যা" },
  area: { en: "Area", bn: "আয়তন" },
  dens: { en: "Density", bn: "ঘনত্ব" },
  size: { en: "City size", bn: "শহরের আকার" },
  known: { en: "Known for", bn: "যে জন্য বিখ্যাত" },
  wonder: { en: "Landmark", bn: "দর্শনীয় স্থান" },
  neighbours: { en: "Bordering districts", bn: "প্রতিবেশী জেলা" },
  rank: { en: "of 64", bn: "৬৪-এর মধ্যে" },
  districts: { en: "Districts", bn: "জেলা" },
  people: { en: "People", bn: "মানুষ" },
  landmarks: { en: "Landmarks", bn: "দর্শনীয় স্থান" },
  top: { en: "Top 10", bn: "সেরা ১০" },
  hint: {
    en: "Click a district to zoom in. Switch to 3D to see the layer rise from the map.",
    bn: "কোনো জেলায় ক্লিক করে জুম করুন। 3D চাপলে ডেটা অনুযায়ী জেলাগুলো উঁচু হয়ে উঠবে।",
  },
  close: { en: "Close", bn: "বন্ধ" },
  sources: { en: "Data & sources", bn: "ডেটা ও সূত্র" },
  landscapeNote: {
    en: "Landscape is a curated classification: each district gets one dominant type.",
    bn: "ভূপ্রকৃতি আমাদের করা শ্রেণিবিভাগ: প্রতিটি জেলায় একটি প্রধান ধরন ধরা হয়েছে।",
  },
};

export default function MapApp() {
  const [lang, setLang] = useState<Lang>("en");
  const [layerId, setLayerId] = useState<LayerId>("population");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [mode3d, setMode3d] = useState(false);
  const [query, setQuery] = useState("");
  const panelRef = useRef<HTMLElement>(null);

  const L = (k: keyof typeof t) => t[k][lang];
  const nameOf = (d: District) => (lang === "bn" ? d.nameBn : d.name);
  const layer = layers.find((l) => l.id === layerId)!;
  const selected = selectedId ? byId(selectedId) : null;
  const hovered = hoverId ? byId(hoverId) : null;

  useEffect(() => {
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
  }, [lang]);

  useEffect(() => {
    if (selectedId && window.innerWidth <= 980) panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedId]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return districts.filter((d) => d.name.toLowerCase().includes(q) || d.nameBn.includes(query.trim())).slice(0, 6);
  }, [query]);

  const top10 = useMemo(() => {
    if (!layer.value) return [];
    return [...districts].sort((a, b) => layer.value!(b) - layer.value!(a)).slice(0, 10);
  }, [layer]);

  const readout = hovered ?? selected;

  return (
    <div className={`app ${lang === "bn" ? "lang-bn" : ""}`}>
      <header className="topbar">
        <div className="brand">
          <span className="crest" aria-hidden>
            ◈
          </span>
          <div>
            <h1>{L("title")}</h1>
            <p>{L("sub")}</p>
          </div>
        </div>
        <div className="controls">
          <div className="search">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L("search")} aria-label={L("search")} />
            {matches.length > 0 && (
              <ul className="results">
                {matches.map((d) => (
                  <li key={d.id}>
                    <button
                      onClick={() => {
                        setSelectedId(d.id);
                        setQuery("");
                      }}
                    >
                      {nameOf(d)} <small>{lang === "bn" ? divisionsBn[d.division] : d.division}</small>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="seg" role="group" aria-label="Language">
            <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>
              EN
            </button>
            <button className={lang === "bn" ? "on" : ""} onClick={() => setLang("bn")}>
              বাং
            </button>
          </div>
        </div>
      </header>

      <section className="stats">
        <Stat label={L("people")} value={formatCompact(totalPop, lang)} />
        <Stat label={L("districts")} value={formatNumber(64, lang)} />
        <Stat label={L("area")} value={`${formatCompact(totalArea, lang)} km²`} />
        <Stat label={L("landmarks")} value={formatNumber(districts.filter((d) => d.wonder).length, lang)} />
      </section>

      <div className="toolbar">
        <nav className="layers" aria-label="Map layers">
          {layers.map((l) => (
            <button key={l.id} className={l.id === layerId ? "on" : ""} onClick={() => setLayerId(l.id)}>
              {lang === "bn" ? l.labelBn : l.label}
            </button>
          ))}
        </nav>
        <button className={`mode3d ${mode3d ? "on" : ""}`} onClick={() => setMode3d((v) => !v)} aria-pressed={mode3d}>
          <span aria-hidden>{mode3d ? "▣" : "◇"}</span> {mode3d ? "3D" : "2D"}
        </button>
      </div>

      <main className="stage">
        <div className="board">
          <RealMap
            layerId={layerId}
            lang={lang}
            selectedId={selectedId}
            mode3d={mode3d}
            onSelect={setSelectedId}
            onHover={setHoverId}
          />

          <div className="readout" aria-live="polite">
            {readout ? (
              <>
                <b>{nameOf(readout)}</b>
                <span>{layerValue(layerId, readout, lang)}</span>
              </>
            ) : (
              <span className="muted">{L("hint")}</span>
            )}
          </div>

          <Legend layerId={layerId} lang={lang} />
        </div>

        <aside ref={panelRef} className={`panel ${selected ? "open" : ""}`} aria-label="District details" key={selected?.id ?? "none"}>
          {selected ? (
            <CityScreen d={selected} lang={lang} L={L} onClose={() => setSelectedId(null)} onPick={setSelectedId} />
          ) : (
            <Overview lang={lang} L={L} layerLabel={lang === "bn" ? layer.labelBn : layer.label} top10={top10} layerId={layerId} onPick={setSelectedId} />
          )}
        </aside>
      </main>

      <footer className="foot">
        <span>
          {lang === "bn"
            ? "সূত্র: বিবিএস জনশুমারি ২০২২; সীমানা: geoBoundaries (CC BY 4.0); ম্যাপ: OpenStreetMap / OpenFreeMap।"
            : "Sources: BBS Census 2022; boundaries: geoBoundaries (CC BY 4.0); basemap: OpenStreetMap / OpenFreeMap."}
        </span>
        <a href="/about">{L("sources")} →</a>
      </footer>
    </div>
  );
}

function layerValue(layerId: LayerId, d: District, lang: Lang) {
  const l = layers.find((x) => x.id === layerId)!;
  if (l.value) return l.format!(l.value(d), lang);
  if (layerId === "terrain") return lang === "bn" ? terrains[d.terrain].labelBn : terrains[d.terrain].label;
  return lang === "bn" ? divisionsBn[d.division] : d.division;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function Legend({ layerId, lang }: { layerId: LayerId; lang: Lang }) {
  if (layerId === "terrain")
    return (
      <div className="legend grid">
        {Object.entries(terrains).map(([k, v]) => (
          <span key={k}>
            <i style={{ background: v.color }} />
            {lang === "bn" ? v.labelBn : v.label}
          </span>
        ))}
      </div>
    );
  if (layerId === "division")
    return (
      <div className="legend grid">
        {Object.entries(divisionColors).map(([k, c]) => (
          <span key={k}>
            <i style={{ background: c }} />
            {lang === "bn" ? divisionsBn[k as keyof typeof divisionsBn] : k}
          </span>
        ))}
      </div>
    );
  const l = layers.find((x) => x.id === layerId)!;
  const [lo, hi] = layerDomain(layerId as "population" | "density" | "area");
  return (
    <div className="legend">
      <div className="ramp" style={{ background: `linear-gradient(90deg, ${rampStops.join(",")})` }} />
      <div className="ramp-labels">
        <span>{l.format!(lo, lang)}</span>
        <span>{lang === "bn" ? "কম → বেশি" : "low → high"}</span>
        <span>{l.format!(hi, lang)}</span>
      </div>
    </div>
  );
}

type LFn = (k: keyof typeof t) => string;

function Overview({
  lang,
  L,
  layerLabel,
  top10,
  layerId,
  onPick,
}: {
  lang: Lang;
  L: LFn;
  layerLabel: string;
  top10: District[];
  layerId: LayerId;
  onPick: (id: string) => void;
}) {
  const max = top10.length && isNumeric(layerId) ? layers.find((l) => l.id === layerId)!.value!(top10[0]) : 1;
  return (
    <div className="intro">
      <h2>{L("top")} · {layerLabel}</h2>
      {top10.length === 0 ? (
        <p className="muted">{L("hint")}</p>
      ) : (
        <ol className="top10">
          {top10.map((d, i) => {
            const l = layers.find((x) => x.id === layerId)!;
            const v = l.value!(d);
            return (
              <li key={d.id} style={{ "--i": i } as CSSProperties}>
                <button onClick={() => onPick(d.id)}>
                  <span className="rk">{formatNumber(i + 1, lang)}</span>
                  <span className="nm">{lang === "bn" ? d.nameBn : d.name}</span>
                  <span className="bar">
                    <i style={{ width: `${Math.max(4, (v / max) * 100)}%` }} />
                  </span>
                  <span className="vl">{l.format!(v, lang)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <p className="muted small">{L("hint")}</p>
    </div>
  );
}

function CountUp({ value, lang, suffix = "" }: { value: number; lang: Lang; suffix?: string }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(value);
    let raf = 0;
    const s = performance.now();
    const tick = (n: number) => {
      const p = Math.min(1, (n - s) / 900);
      setV(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <>
      {formatNumber(v, lang)}
      {suffix}
    </>
  );
}

function CityScreen({
  d,
  lang,
  L,
  onClose,
  onPick,
}: {
  d: District;
  lang: Lang;
  L: LFn;
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const ter = terrains[d.terrain];
  const rows = [
    { k: L("pop"), val: d.population, suffix: "", rank: rankOf(d, (x) => x.population) },
    { k: L("area"), val: d.areaKm2, suffix: " km²", rank: rankOf(d, (x) => x.areaKm2) },
    { k: L("dens"), val: density(d), suffix: "/km²", rank: rankOf(d, density) },
  ];
  const nbs = (geoDerived[d.name]?.neighbors ?? []).map(byName).filter(Boolean) as District[];
  return (
    <div className="city">
      <button className="close" onClick={onClose} aria-label={L("close")}>
        ×
      </button>
      <div className="city-head" style={{ "--tc": ter.color } as CSSProperties}>
        <div className="size-badge" title={L("size")}>
          {formatNumber(citySize(d), lang)}
        </div>
        <div>
          <h2>{lang === "bn" ? d.nameBn : d.name}</h2>
          <p className="alt">{lang === "bn" ? d.name : d.nameBn}</p>
        </div>
      </div>
      <div className="chips">
        <span className="chip" style={{ borderColor: divisionColors[d.division] }}>
          {lang === "bn" ? `${divisionsBn[d.division]} বিভাগ` : `${d.division} Division`}
        </span>
        <span className="chip" style={{ borderColor: ter.color }}>
          {lang === "bn" ? ter.labelBn : ter.label}
        </span>
      </div>

      <dl className="facts">
        {rows.map((r) => (
          <div key={r.k}>
            <dt>{r.k}</dt>
            <dd>
              <CountUp value={r.val} lang={lang} suffix={r.suffix} />
              <small>
                #{formatNumber(r.rank, lang)} {L("rank")}
              </small>
            </dd>
          </div>
        ))}
      </dl>

      <h3>{L("known")}</h3>
      <p>{lang === "bn" ? d.knownForBn : d.knownFor}</p>

      {d.wonder && (
        <div className="wonder-card">
          <span>★ {L("wonder")}</span>
          <b>{lang === "bn" ? d.wonder.nameBn : d.wonder.name}</b>
        </div>
      )}

      {nbs.length > 0 && (
        <>
          <h3>{L("neighbours")}</h3>
          <div className="nbs">
            {nbs.map((n) => (
              <button key={n.id} onClick={() => onPick(n.id)}>
                {lang === "bn" ? n.nameBn : n.name}
              </button>
            ))}
          </div>
        </>
      )}
      <p className="note">{L("landscapeNote")}</p>
    </div>
  );
}
