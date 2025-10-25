"use client";

import React, { useMemo, useState, useCallback, useRef, useEffect } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
  Marker,
} from "react-simple-maps";
import { geoCentroid } from "d3-geo";

type Props = {
  activeState: string;
  onSelect: (name: string) => void;
  countsByState?: Record<string, number>;
  exclude?: string[];
  topoUrl?: string;
  enableZoom?: boolean;
  initialZoom?: number; // min aussi
  maxZoom?: number;
  scrollTargetSelector?: string;
  scrollOffsetPx?: number;
};

const DEFAULT_TOPO =
  "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

/** 🎨 Couleurs selon ta charte */
const COLOR_BASE_BEIGE = "var(--color-beige)";        // fond des États
const COLOR_ACTIVE      = "var(--color-rose-dark)";   // État actif
const COLOR_HOVER       = "var(--color-rose-dark)";   // survol
const STROKE            = "color-mix(in oklch, var(--color-rose-dark) 25%, transparent)"; // contour léger
const STATE_CODE_COLOR  = "var(--color-rose-mid)";                  // initiales = blanc

/** Codes USPS */
const STATE_CODE: Record<string, string> = {
  Alabama: "AL", Alaska: "AK", Arizona: "AZ", Arkansas: "AR", California: "CA",
  Colorado: "CO", Connecticut: "CT", Delaware: "DE", Florida: "FL", Georgia: "GA",
  Hawaii: "HI", Idaho: "ID", Illinois: "IL", Indiana: "IN", Iowa: "IA",
  Kansas: "KS", Kentucky: "KY", Louisiana: "LA", Maine: "ME", Maryland: "MD",
  Massachusetts: "MA", Michigan: "MI", Minnesota: "MN", Mississippi: "MS", Missouri: "MO",
  Montana: "MT", Nebraska: "NE", Nevada: "NV", "New Hampshire": "NH", "New Jersey": "NJ",
  "New Mexico": "NM", "New York": "NY", "North Carolina": "NC", "North Dakota": "ND",
  Ohio: "OH", Oklahoma: "OK", Oregon: "OR", Pennsylvania: "PA", "Rhode Island": "RI",
  "South Carolina": "SC", "South Dakota": "SD", Tennessee: "TN", Texas: "TX", Utah: "UT",
  Vermont: "VT", Virginia: "VA", Washington: "WA", "West Virginia": "WV", Wisconsin: "WI",
  Wyoming: "WY", "District of Columbia": "DC",
};

function stateFill(isActive: boolean) {
  return isActive ? COLOR_ACTIVE : COLOR_BASE_BEIGE;
}

export default function MapUSA({
  activeState,
  onSelect,
  countsByState = {},
  exclude = [],
  topoUrl = DEFAULT_TOPO,
  enableZoom = true,
  initialZoom = 1.05,
  maxZoom = 8,
  scrollTargetSelector,
  scrollOffsetPx = 0,
}: Props) {
  const excluded = useMemo(() => new Set(exclude), [exclude]);

  const minZoom = initialZoom;
  const [zoom, setZoom] = useState(initialZoom);
  const [center, setCenter] = useState<[number, number]>([-96, 38]);
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  // Empêche le scroll page pendant zoom sur la carte
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (enableZoom) e.preventDefault();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel as any);
  }, [enableZoom]);

  const clampZoom = useCallback(
    (z: number) => Math.min(Math.max(z, minZoom), maxZoom),
    [minZoom, maxZoom]
  );

  const handleMoveEnd = useCallback(
    (pos: { coordinates: [number, number]; zoom: number }) => {
      setCenter(pos.coordinates);
      setZoom(clampZoom(pos.zoom));
    },
    [clampZoom]
  );

  const stepZoom = useCallback(
    (dir: 1 | -1) => setZoom((z) => clampZoom(dir === 1 ? z * 1.25 : z / 1.25)),
    [clampZoom]
  );

  const resetView = useCallback(() => {
    setZoom(initialZoom);
    setCenter([-96, 38]);
  }, [initialZoom]);

  /** Clic État : sélection + recentrage/zoom + scroll optionnel */
  const onStateClick = useCallback(
    (name: string, centroid?: [number, number]) => {
      onSelect(name);

      if (enableZoom && centroid) {
        setCenter(centroid);
        setZoom((z) => clampZoom(Math.max(z, 2)));
      }

      if (scrollTargetSelector) {
        setTimeout(() => {
          const el = document.querySelector(scrollTargetSelector) as HTMLElement | null;
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const targetTop =
            rect.bottom + window.scrollY - window.innerHeight + (scrollOffsetPx ?? 0);
          window.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
        }, 150);
      }
    },
    [onSelect, enableZoom, clampZoom, scrollTargetSelector, scrollOffsetPx]
  );

  const handleMarkerKey =
    (name: string, coords: [number, number]) =>
    (e: React.KeyboardEvent<SVGGElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onStateClick(name, coords);
      }
    };

  return (
    <div
      ref={wrapperRef}
      className="relative w-full rounded-3xl overflow-hidden shadow-sm h-[600px] sm:h-[700px] md:h-[820px]"
      style={{ touchAction: "none", background: "transparent" }}
    >
      {/* Boutons zoom (rose-dark / texte blanc) */}
      {enableZoom && (
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-1">
          <button
            onClick={() => stepZoom(1)}
            className="bg-rose-dark text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm transition hover:opacity-90"
            aria-label="Zoom in"
            title="Zoom in"
          >
            +
          </button>
          <button
            onClick={() => stepZoom(-1)}
            className="bg-rose-dark text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-sm transition hover:opacity-90"
            aria-label="Zoom out"
            title="Zoom out"
          >
            −
          </button>
          <button
            onClick={resetView}
            className="bg-rose-dark/90 text-white px-2 py-1 rounded-lg text-[10px] shadow-sm transition hover:opacity-90"
            aria-label="Reset view"
            title="Réinitialiser la vue"
          >
            Reset
          </button>
        </div>
      )}

      <ComposableMap projection="geoAlbersUsa" style={{ width: "100%", height: "100%" }}>
        <ZoomableGroup
          center={center}
          zoom={zoom}
          minZoom={minZoom}
          maxZoom={maxZoom}
          onMoveEnd={handleMoveEnd}
        >
          <Geographies geography={topoUrl}>
            {({ geographies }) => {
              const list = Array.isArray(geographies) ? geographies : [];
              const markers: Array<{ name: string; coords: [number, number]; fill: string }> = [];

              return (
                <>
                  {list.map((geo) => {
                    const name = (geo.properties as any).name as string;
                    if (excluded.has(name)) return null;

                    const isActive = name === activeState;
                    const baseFill = stateFill(isActive);

                    // Centroïde de l'État => emplacement du code
                    let centroid: [number, number] | null = null;
                    try {
                      const c = geoCentroid(geo as any);
                      centroid = [c[0], c[1]];
                      if (Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])) {
                        markers.push({ name, coords: centroid as [number, number], fill: baseFill });
                      }
                    } catch { /* noop */ }

                    return (
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        onClick={() => onStateClick(name, centroid ?? undefined)}
                        onMouseEnter={() => setHoveredState(name)}
                        onMouseLeave={() => setHoveredState(null)}
                        style={{
                          default: { fill: baseFill, stroke: STROKE, strokeWidth: 0.6, outline: "none" },
                          hover:   { fill: COLOR_HOVER, stroke: COLOR_HOVER, strokeWidth: 0.8, outline: "none", cursor: "pointer" },
                          pressed: { fill: COLOR_ACTIVE, outline: "none" },
                        }}
                      />
                    );
                  })}

                  {/* Codes d'État — blancs, cliquables */}
                  {markers.map(({ name, coords, fill }) => {
                    const code = STATE_CODE[name];
                    if (!code) return null;

                    // Taille selon zoom (compensation simple)
                    const scale      = 1 / Math.sqrt(zoom);
                    const baseW      = 26;
                    const baseH      = 16;
                    const width      = Math.max(14, baseW * scale);
                    const height     = Math.max(10, baseH * scale);
                    let rx           = Math.min(6, width / 2 - 0.5, height / 2 - 0.5);
                    rx               = Math.max(rx, 2);
                    const isHovered  = hoveredState === name;
                    const currentFill= isHovered ? COLOR_HOVER : fill;
                    const fontSize   = Math.max(7, 8 * scale);
                    const strokeW    = Math.max(0.5, 0.6 * scale);

                    return (
                      <Marker key={`pin-${name}`} coordinates={coords}>
                        <g
                          role="button"
                          tabIndex={0}
                          aria-label={`Select ${name}`}
                          onClick={() => onStateClick(name, coords)}
                          onKeyDown={handleMarkerKey(name, coords)}
                          onMouseEnter={() => setHoveredState(name)}
                          onMouseLeave={() => setHoveredState(null)}
                          style={{ pointerEvents: "auto", cursor: "pointer", transition: "all 0.15s ease-in-out" }}
                        >
                          <rect
                            x={-width / 2}
                            y={-height / 2}
                            width={width}
                            height={height}
                            rx={rx}
                            fill={currentFill}
                            stroke="#db638b"
                            strokeWidth={strokeW}
                            filter="drop-shadow(0 1px 1px rgba(0,0,0,0.12))"
                            style={{ transition: "all 0.2s ease-in-out" }}
                          />
                          <text
                            x={0}
                            y={0}
                            fontSize={fontSize}
                            fontWeight={800}
                            fill={STATE_CODE_COLOR}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            style={{ transition: "all 0.2s ease-in-out" }}
                          >
                            {code}
                          </text>
                        </g>
                      </Marker>
                    );
                  })}
                </>
              );
            }}
          </Geographies>
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
}
