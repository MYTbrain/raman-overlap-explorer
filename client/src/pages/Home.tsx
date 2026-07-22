/**
 * Raman Mode Overlap Explorer — Home Page
 * Dark Lab / Scientific Instrument UI
 * Design: Instrument-grade panels, sharp technical frames, laser-line accents
 * Fonts: IBM Plex Serif (headings), IBM Plex Sans (body), IBM Plex Mono (data)
 * Color semantics: cyan=laser/active, amber=bismuth, green=magnesium, coral=overlap
 */

import { useState, useMemo, useCallback } from "react";
import { Slider } from "@/components/ui/slider";
import {
  bismuthCompounds,
  magnesiumCompounds,
  getOverlappingPairs,
  getFreqColor,
  TOLERANCE,
  type OverlapPair,
} from "@/lib/ramanData";
import {
  biMgMaterialIdByName,
  biMgMaterialById,
  biMgMaterialPhases,
  biMgPreset,
  biMgSpectra,
  computeBiMgMatches,
  projectBiMgMatch,
} from "@/lib/biMgPreset";
import {
  buildComparisonExportPayload,
  serializeComparisonCsv,
  type ComparisonExportInput,
  type ElectrodynamicAnnotations,
} from "@/lib/comparisonExports";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  modeInsights,
  electroProperties,
  pairProperties,
  getInsightsForOverlap,
} from "@/lib/electroData";

const ALL_COMPOUNDS = [...bismuthCompounds, ...magnesiumCompounds];
const CORPUS_VERSION = "bi-mg-curated-v1";
const DATA_FREQUENCY_MAX = Math.ceil(
  Math.max(...ALL_COMPOUNDS.flatMap((compound) => compound.modes.map((mode) => mode.freq))) / 50
) * 50;

function getAxisTicks([minimum, maximum]: [number, number]) {
  const span = Math.max(1, maximum - minimum);
  const step = span <= 300 ? 50 : span <= 700 ? 100 : 200;
  const first = Math.ceil(minimum / step) * step;
  const ticks: number[] = [];
  for (let tick = first; tick <= maximum; tick += step) ticks.push(tick);
  return ticks;
}

// ─── Instrument Panel Wrapper ──────────────────────────────────────────────────
function InstrumentPanel({
  children,
  label,
  className = "",
}: {
  children: React.ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative ${className}`}
      style={{
        background: "oklch(0.155 0.012 250)",
        border: "1px solid oklch(1 0 0 / 0.10)",
        borderRadius: 6,
        boxShadow: "inset 0 1px 0 oklch(1 0 0 / 0.05), 0 2px 12px oklch(0 0 0 / 0.4)",
      }}
    >
      {label && (
        <div
          className="absolute -top-px left-4 px-2 text-[10px] font-mono tracking-widest uppercase"
          style={{
            color: "oklch(0.75 0.18 195 / 0.8)",
            background: "oklch(0.155 0.012 250)",
            borderLeft: "1px solid oklch(0.75 0.18 195 / 0.3)",
            borderRight: "1px solid oklch(0.75 0.18 195 / 0.3)",
            borderBottom: "1px solid oklch(0.155 0.012 250)",
            marginTop: "-1px",
          }}
        >
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

// ─── Readout Stat ──────────────────────────────────────────────────────────────
function ReadoutStat({
  value,
  label,
  color,
  unit = "",
}: {
  value: number;
  label: string;
  color: string;
  unit?: string;
}) {
  return (
    <div
      style={{
        background: "oklch(0.13 0.012 250)",
        border: "1px solid oklch(1 0 0 / 0.08)",
        borderTop: `2px solid ${color}`,
        borderRadius: 4,
        padding: "12px 16px",
      }}
    >
      <div
        className="font-mono font-semibold leading-none"
        style={{ color, fontSize: 28, letterSpacing: "-0.02em" }}
      >
        {value}
        {unit && <span style={{ fontSize: 14, opacity: 0.6, marginLeft: 3 }}>{unit}</span>}
      </div>
      <div className="text-[11px] mt-1.5" style={{ color: "oklch(0.55 0.015 250)" }}>
        {label}
      </div>
    </div>
  );
}

// ─── Spectral Bar Chart ────────────────────────────────────────────────────────
function SpectralBarChart({
  selectedBi,
  selectedMg,
  highlights,
  toleranceCm1,
  frequencyRangeCm1,
}: {
  selectedBi: string | null;
  selectedMg: string | null;
  highlights: OverlapPair[];
  toleranceCm1: number;
  frequencyRangeCm1: [number, number];
}) {
  const materialsA = selectedBi
    ? bismuthCompounds.filter((c) => c.name === selectedBi)
    : bismuthCompounds;
  const materialsB = selectedMg
    ? magnesiumCompounds.filter((c) => c.name === selectedMg)
    : magnesiumCompounds;

  const highlightFreqs = new Set(highlights.flatMap((h) => [h.shiftACm1, h.shiftBCm1]));
  const CM_TO_THZ = 0.02998;
  const [minimumFrequency, maximumFrequency] = frequencyRangeCm1;
  const frequencySpan = Math.max(1, maximumFrequency - minimumFrequency);
  const axisTicks = getAxisTicks(frequencyRangeCm1);
  const positionForFrequency = (frequency: number) => ((frequency - minimumFrequency) / frequencySpan) * 100;

  return (
    <div className="space-y-2">
      {/* Frequency axis ruler — cm⁻¹ scale */}
      <div className="relative h-10 ml-28 mr-2">
        <div
          className="absolute inset-0 rounded-sm"
          style={{
            background: "linear-gradient(to right, #7c3aed22, #0891b222, #05966922, #d9770622, #ea580c22, #dc262622)",
            borderBottom: "1px solid oklch(1 0 0 / 0.12)",
          }}
        />
        {/* cm⁻¹ ticks (top row) */}
        {axisTicks.map((tick) => (
          <div
            key={`cm-${tick}`}
            className="absolute flex flex-col items-center"
            style={{ left: `${positionForFrequency(tick)}%`, transform: "translateX(-50%)" }}
          >
            <div style={{ width: 1, height: 6, background: "oklch(1 0 0 / 0.2)", marginTop: 2 }} />
            <span className="text-[9px] font-mono" style={{ color: "oklch(0.5 0.01 250)", marginTop: 1 }}>
              {tick}
            </span>
          </div>
        ))}
        {/* THz ticks (bottom row) */}
        {axisTicks.map((tick) => (
          <div
            key={`thz-${tick}`}
            className="absolute flex flex-col items-center"
            style={{ left: `${positionForFrequency(tick)}%`, transform: "translateX(-50%)", bottom: 0 }}
          >
            <span className="text-[9px] font-mono" style={{ color: "oklch(0.75 0.18 195 / 0.6)", marginBottom: 1 }}>
              {(tick * CM_TO_THZ).toFixed(1)}
            </span>
            <div style={{ width: 1, height: 4, background: "oklch(0.75 0.18 195 / 0.3)", marginBottom: 2 }} />
          </div>
        ))}
        {/* Unit labels */}
        <span
          className="absolute right-0 top-1 text-[10px] font-mono"
          style={{ color: "oklch(0.55 0.015 250)" }}
        >
          cm⁻¹
        </span>
        <span
          className="absolute right-0 bottom-1 text-[10px] font-mono"
          style={{ color: "oklch(0.75 0.18 195 / 0.6)" }}
        >
          THz
        </span>
      </div>

      {/* Bismuth section */}
      <div
        className="rounded-sm overflow-hidden"
        style={{ border: "1px solid oklch(0.75 0.15 55 / 0.15)" }}
      >
        <div
          className="px-2 py-1 text-[10px] font-mono tracking-widest uppercase flex items-center gap-2"
          style={{
            background: "oklch(0.75 0.15 55 / 0.08)",
            borderBottom: "1px solid oklch(0.75 0.15 55 / 0.15)",
            color: "oklch(0.80 0.12 55)",
          }}
        >
          <div className="w-2 h-2 rounded-full" style={{ background: "oklch(0.75 0.15 55)" }} />
          Bismuth Compounds
        </div>
        <div className="py-1 space-y-0.5">
          {materialsA.map((compound) => (
            <div key={compound.name} className="flex items-center gap-2 px-2">
              <div
                className="text-[11px] text-right shrink-0 w-24 font-mono truncate"
                style={{ color: compound.color }}
                title={compound.name}
              >
                {compound.name}
              </div>
              <div
                className="relative flex-1 h-4 rounded-sm overflow-hidden"
                style={{ background: "oklch(0.12 0.01 250)" }}
              >
                {compound.modes.filter((mode) => mode.freq >= minimumFrequency && mode.freq <= maximumFrequency).map((mode) => {
                  const isHighlighted = highlightFreqs.has(mode.freq);
                  const left = positionForFrequency(mode.freq);
                  return (
                    <div
                      key={mode.freq}
                      className="absolute top-0 bottom-0 transition-all duration-200"
                      style={{
                        left: `${left}%`,
                        width: isHighlighted ? 2 : 1,
                        backgroundColor: isHighlighted ? "#fb923c" : compound.color,
                        opacity: isHighlighted ? 1 : 0.7,
                        boxShadow: isHighlighted ? "0 0 8px #fb923c, 0 0 2px #fb923c" : `0 0 3px ${compound.color}`,
                        transform: "translateX(-50%)",
                      }}
                      title={`${mode.freq} cm⁻¹ (${mode.symmetry}): ${mode.assignment}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Magnesium section */}
      <div
        className="rounded-sm overflow-hidden"
        style={{ border: "1px solid oklch(0.70 0.18 145 / 0.15)" }}
      >
        <div
          className="px-2 py-1 text-[10px] font-mono tracking-widest uppercase flex items-center gap-2"
          style={{
            background: "oklch(0.70 0.18 145 / 0.08)",
            borderBottom: "1px solid oklch(0.70 0.18 145 / 0.15)",
            color: "oklch(0.75 0.14 145)",
          }}
        >
          <div className="w-2 h-2 rounded-full" style={{ background: "oklch(0.70 0.18 145)" }} />
          Magnesium Compounds
        </div>
        <div className="py-1 space-y-0.5">
          {materialsB.map((compound) => (
            <div key={compound.name} className="flex items-center gap-2 px-2">
              <div
                className="text-[11px] text-right shrink-0 w-24 font-mono truncate"
                style={{ color: compound.color }}
                title={compound.name}
              >
                {compound.name}
              </div>
              <div
                className="relative flex-1 h-4 rounded-sm overflow-hidden"
                style={{ background: "oklch(0.12 0.01 250)" }}
              >
                {compound.modes.filter((mode) => mode.freq >= minimumFrequency && mode.freq <= maximumFrequency).map((mode) => {
                  const isHighlighted = highlightFreqs.has(mode.freq);
                  const left = positionForFrequency(mode.freq);
                  return (
                    <div
                      key={mode.freq}
                      className="absolute top-0 bottom-0 transition-all duration-200"
                      style={{
                        left: `${left}%`,
                        width: isHighlighted ? 2 : 1,
                        backgroundColor: isHighlighted ? "#fb923c" : compound.color,
                        opacity: isHighlighted ? 1 : 0.7,
                        boxShadow: isHighlighted ? "0 0 8px #fb923c, 0 0 2px #fb923c" : `0 0 3px ${compound.color}`,
                        transform: "translateX(-50%)",
                      }}
                      title={`${mode.freq} cm⁻¹ (${mode.symmetry}): ${mode.assignment}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 ml-28 text-[10px] font-mono" style={{ color: "oklch(0.50 0.01 250)" }}>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-px" style={{ background: "oklch(0.75 0.15 55)", boxShadow: "0 0 3px oklch(0.75 0.15 55)" }} />
          <span>Bi mode</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-px" style={{ background: "oklch(0.70 0.18 145)", boxShadow: "0 0 3px oklch(0.70 0.18 145)" }} />
          <span>Mg mode</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-0.5" style={{ background: "#fb923c", boxShadow: "0 0 5px #fb923c" }} />
          <span>Overlap ±{toleranceCm1} cm⁻¹</span>
        </div>
      </div>
    </div>
  );
}

// ─── Overlap Matrix ────────────────────────────────────────────────────────────
function OverlapMatrix({
  onSelectPair,
  selectedPair,
  overlaps,
}: {
  onSelectPair: (bi: string, mg: string) => void;
  selectedPair: { bi: string; mg: string } | null;
  overlaps: OverlapPair[];
}) {
  const matrix = useMemo(() => {
    const m: Record<string, Record<string, number>> = {};
    for (const bi of bismuthCompounds) {
      m[bi.name] = {};
      for (const mg of magnesiumCompounds) {
        m[bi.name][mg.name] = 0;
      }
    }
    for (const ov of overlaps) {
      m[ov.materialAName][ov.materialBName]++;
    }
    return m;
  }, [overlaps]);

  const maxCount = Math.max(...Object.values(matrix).flatMap((row) => Object.values(row)));

  return (
    <div className="overflow-x-auto">
      <table className="text-[11px] border-collapse w-full">
        <thead>
          <tr>
            <th
              className="text-left p-2 font-mono text-[10px] uppercase tracking-wider"
              style={{ color: "oklch(0.45 0.01 250)", borderBottom: "1px solid oklch(1 0 0 / 0.08)" }}
            >
              Bi ╲ Mg
            </th>
            {magnesiumCompounds.map((mg) => (
              <th
                key={mg.name}
                className="p-1.5 text-center font-mono"
                style={{
                  color: mg.color,
                  minWidth: 58,
                  borderBottom: "1px solid oklch(1 0 0 / 0.08)",
                  borderLeft: "1px solid oklch(1 0 0 / 0.05)",
                }}
              >
                <div
                  style={{
                    writingMode: "vertical-rl",
                    transform: "rotate(180deg)",
                    whiteSpace: "nowrap",
                    fontSize: 10,
                    padding: "4px 0",
                  }}
                >
                  {mg.name}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bismuthCompounds.map((bi, ri) => (
            <tr
              key={bi.name}
              style={{ borderBottom: "1px solid oklch(1 0 0 / 0.05)" }}
            >
              <td
                className="p-2 font-mono text-[11px]"
                style={{
                  color: bi.color,
                  borderRight: "1px solid oklch(1 0 0 / 0.08)",
                  background: ri % 2 === 0 ? "oklch(1 0 0 / 0.01)" : "transparent",
                }}
              >
                {bi.name}
              </td>
              {magnesiumCompounds.map((mg) => {
                const count = matrix[bi.name][mg.name];
                const isSelected =
                  selectedPair?.bi === bi.name && selectedPair?.mg === mg.name;
                const intensity = count > 0 ? count / maxCount : 0;
                return (
                  <td
                    key={mg.name}
                    className="p-1 text-center transition-all duration-150"
                    onClick={() => count > 0 && onSelectPair(bi.name, mg.name)}
                    style={{
                      backgroundColor: count > 0
                        ? `oklch(0.75 0.22 25 / ${0.08 + intensity * 0.45})`
                        : ri % 2 === 0 ? "oklch(1 0 0 / 0.01)" : "transparent",
                      outline: isSelected ? "1px solid oklch(0.75 0.22 25 / 0.7)" : "none",
                      outlineOffset: -1,
                      cursor: count > 0 ? "pointer" : "default",
                      borderLeft: "1px solid oklch(1 0 0 / 0.05)",
                    }}
                    title={count > 0 ? `${bi.name} ↔ ${mg.name}: ${count} overlap(s)` : "No overlap"}
                  >
                    {count > 0 ? (
                      <span className="font-mono font-bold" style={{ color: "oklch(0.88 0.18 25)", fontSize: 13 }}>
                        {count}
                      </span>
                    ) : (
                      <span style={{ color: "oklch(0.25 0.01 250)" }}>·</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Scatter Plot ──────────────────────────────────────────────────────────────
function OverlapScatterPlot({ overlaps, frequencyRangeCm1 }: { overlaps: OverlapPair[]; frequencyRangeCm1: [number, number] }) {
  const CM_TO_THZ = 0.02998; // Conversion factor: cm⁻¹ to THz
  const axisTicks = getAxisTicks(frequencyRangeCm1);
  const thzTicks = axisTicks.map((tick) => tick * CM_TO_THZ);
  
  const data = overlaps.map((ov) => ({
    x: ov.shiftACm1,
    y: ov.shiftBCm1,
    xTHz: ov.shiftACm1 * CM_TO_THZ,
    yTHz: ov.shiftBCm1 * CM_TO_THZ,
    materialAName: ov.materialAName,
    materialBName: ov.materialBName,
    delta: ov.deltaCm1,
    biSym: ov.symmetryA,
    mgSym: ov.symmetryB,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div
          className="text-xs space-y-1.5 p-3"
          style={{
            background: "oklch(0.155 0.012 250)",
            border: "1px solid oklch(0.75 0.22 25 / 0.4)",
            borderRadius: 4,
            boxShadow: "0 4px 20px oklch(0 0 0 / 0.5)",
          }}
        >
          <div className="font-semibold" style={{ color: "#fb923c" }}>
            {d.materialAName} ↔ {d.materialBName}
          </div>
          <div className="font-mono" style={{ color: "#fbbf24" }}>
            Bi: {d.x} cm⁻¹ = {d.xTHz.toFixed(2)} THz ({d.biSym})
          </div>
          <div className="font-mono" style={{ color: "#34d399" }}>
            Mg: {d.y} cm⁻¹ = {d.yTHz.toFixed(2)} THz ({d.mgSym})
          </div>
          <div className="font-mono" style={{ color: "oklch(0.55 0.01 250)" }}>
            Δν = {d.delta > 0 ? "+" : ""}{d.delta} cm⁻¹
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={340}>
      <ScatterChart margin={{ top: 16, right: 24, bottom: 36, left: 24 }}>
        <CartesianGrid strokeDasharray="2 4" stroke="oklch(1 0 0 / 0.05)" />
        <XAxis
          type="number"
          dataKey="x"
          domain={frequencyRangeCm1}
          name="Bi frequency"
          label={{
            value: "Bi compound frequency (cm⁻¹ / THz)",
            position: "insideBottom",
            offset: -18,
            fill: "oklch(0.50 0.01 250)",
            fontSize: 10,
            fontFamily: "'IBM Plex Mono', monospace",
          }}
          tickFormatter={(value) => `${value}\n(${(value * CM_TO_THZ).toFixed(1)})`}
          tick={{ fill: "oklch(0.45 0.01 250)", fontSize: 9, fontFamily: "'IBM Plex Mono', monospace" }}
          tickLine={{ stroke: "oklch(1 0 0 / 0.08)" }}
          axisLine={{ stroke: "oklch(1 0 0 / 0.12)" }}
          ticks={axisTicks}
        />
        <YAxis
          type="number"
          dataKey="y"
          domain={frequencyRangeCm1}
          name="Mg frequency"
          label={{
            value: "Mg compound frequency (cm⁻¹ / THz)",
            angle: -90,
            position: "insideLeft",
            offset: 12,
            fill: "oklch(0.70 0.18 145 / 0.8)",
            fontSize: 10,
            fontFamily: "'IBM Plex Mono', monospace",
          }}
          tickFormatter={(value) => `${value} (${(value * CM_TO_THZ).toFixed(1)})`}
          tick={{ fill: "oklch(0.70 0.18 145 / 0.8)", fontSize: 9, fontFamily: "'IBM Plex Mono', monospace" }}
          tickLine={{ stroke: "oklch(0.70 0.18 145 / 0.15)" }}
          axisLine={{ stroke: "oklch(0.70 0.18 145 / 0.2)" }}
          ticks={axisTicks}
        />
        <YAxis
          yAxisId="right"
          type="number"
          domain={frequencyRangeCm1.map((value) => value * CM_TO_THZ)}
          orientation="right"
          label={{
            value: "Mg frequency (THz / cm⁻¹)",
            angle: 90,
            position: "insideRight",
            offset: -12,
            fill: "oklch(0.75 0.18 195 / 0.7)",
            fontSize: 10,
            fontFamily: "'IBM Plex Mono', monospace",
          }}
          tickFormatter={(value) => `${value.toFixed(1)} (${(value / CM_TO_THZ).toFixed(0)})`}
          tick={{ fill: "oklch(0.75 0.18 195 / 0.7)", fontSize: 9, fontFamily: "'IBM Plex Mono', monospace" }}
          tickLine={{ stroke: "oklch(0.75 0.18 195 / 0.15)" }}
          axisLine={{ stroke: "oklch(0.75 0.18 195 / 0.2)" }}
          ticks={thzTicks}
        />
        <ReferenceLine
          segment={[{ x: frequencyRangeCm1[0], y: frequencyRangeCm1[0] }, { x: frequencyRangeCm1[1], y: frequencyRangeCm1[1] }]}
          stroke="oklch(0.75 0.22 25 / 0.25)"
          strokeDasharray="4 4"
        />
        <Tooltip content={<CustomTooltip />} />
        <Scatter data={data} name="Overlaps">
          {data.map((entry, index) => (
            <Cell
              key={index}
              fill={getFreqColor((entry.x + entry.y) / 2)}
              opacity={0.9}
              r={5}
            />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}

// ─── Overlap Table ─────────────────────────────────────────────────────────────
function OverlapTable({ overlaps }: { overlaps: OverlapPair[] }) {
  return (
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr style={{ borderBottom: "1px solid oklch(1 0 0 / 0.12)" }}>
          {[
            { label: "Bi Compound", align: "left" },
            { label: "Bi ν (cm⁻¹)", align: "right", mono: true, color: "oklch(0.80 0.12 55)" },
            { label: "Bi Mode", align: "center" },
            { label: "Δν", align: "center", mono: true, color: "oklch(0.80 0.18 25)" },
            { label: "Mg Mode", align: "center" },
            { label: "Mg ν (cm⁻¹)", align: "left", mono: true, color: "oklch(0.75 0.14 145)" },
            { label: "Mg Compound", align: "left" },
          ].map((col) => (
            <th
              key={col.label}
              className={`p-2 text-${col.align} text-[10px] uppercase tracking-wider font-medium`}
              style={{
                color: col.color || "oklch(0.45 0.01 250)",
                fontFamily: col.mono ? "'IBM Plex Mono', monospace" : undefined,
              }}
            >
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {overlaps.map((ov, i) => (
          <tr
            key={i}
            style={{
              borderBottom: "1px solid oklch(1 0 0 / 0.05)",
              background: i % 2 === 0 ? "oklch(1 0 0 / 0.015)" : "transparent",
            }}
          >
            <td className="p-2">
              <span
                className="font-mono text-[11px] px-1.5 py-0.5 rounded-sm"
                style={{
                  color: "oklch(0.85 0.12 55)",
                  background: "oklch(0.75 0.15 55 / 0.12)",
                  border: "1px solid oklch(0.75 0.15 55 / 0.25)",
                }}
              >
                {ov.materialAName}
              </span>
            </td>
            <td className="p-2 text-right">
              <span
                className="font-mono font-semibold text-[12px]"
                style={{ color: getFreqColor(ov.shiftACm1) }}
              >
                {ov.shiftACm1}
              </span>
            </td>
            <td className="p-2 text-center">
              <span className="font-mono text-[11px]" style={{ color: "oklch(0.65 0.01 250)" }}>
                {ov.symmetryA}
              </span>
              <div className="text-[10px] max-w-[110px] mx-auto truncate" style={{ color: "oklch(0.40 0.01 250)" }} title={ov.assignmentA}>
                {ov.assignmentA}
              </div>
            </td>
            <td className="p-2 text-center">
              <span
                className="font-mono text-[11px] px-1.5 py-0.5 rounded-sm"
                style={{
                  color: "oklch(0.85 0.18 25)",
                  background: "oklch(0.75 0.22 25 / 0.12)",
                  border: "1px solid oklch(0.75 0.22 25 / 0.25)",
                }}
              >
                {ov.deltaCm1 > 0 ? "+" : ""}{ov.deltaCm1}
              </span>
            </td>
            <td className="p-2 text-center">
              <span className="font-mono text-[11px]" style={{ color: "oklch(0.65 0.01 250)" }}>
                {ov.symmetryB}
              </span>
              <div className="text-[10px] max-w-[110px] mx-auto truncate" style={{ color: "oklch(0.40 0.01 250)" }} title={ov.assignmentB}>
                {ov.assignmentB}
              </div>
            </td>
            <td className="p-2">
              <span
                className="font-mono font-semibold text-[12px]"
                style={{ color: getFreqColor(ov.shiftBCm1) }}
              >
                {ov.shiftBCm1}
              </span>
            </td>
            <td className="p-2">
              <span
                className="font-mono text-[11px] px-1.5 py-0.5 rounded-sm"
                style={{
                  color: "oklch(0.82 0.14 145)",
                  background: "oklch(0.70 0.18 145 / 0.12)",
                  border: "1px solid oklch(0.70 0.18 145 / 0.25)",
                }}
              >
                {ov.materialBName}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ─── Compound Detail Panel ─────────────────────────────────────────────────────
function CompoundDetail({ name, onClose, overlaps }: { name: string; onClose: () => void; overlaps: OverlapPair[] }) {
  const compound = [...bismuthCompounds, ...magnesiumCompounds].find((c) => c.name === name);
  if (!compound) return null;

  const isBi = compound.collectionIds.includes("bismuth");
  const compoundOverlaps = overlaps.filter(
    (ov) => ov.materialAName === name || ov.materialBName === name
  );
  const overlappingFreqs = new Set(
    compoundOverlaps.map((ov) => (isBi ? ov.shiftACm1 : ov.shiftBCm1))
  );

  return (
    <InstrumentPanel label={`COMPOUND · ${compound.name}`} className="p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3
            className="text-base font-semibold"
            style={{ color: compound.color, fontFamily: "'IBM Plex Serif', serif" }}
          >
            {compound.name}
          </h3>
          <div className="text-[11px] font-mono mt-0.5" style={{ color: "oklch(0.50 0.01 250)" }}>
            {compound.structure}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded-sm"
            style={{
              color: isBi ? "oklch(0.85 0.12 55)" : "oklch(0.82 0.14 145)",
              background: isBi ? "oklch(0.75 0.15 55 / 0.15)" : "oklch(0.70 0.18 145 / 0.15)",
              border: `1px solid ${isBi ? "oklch(0.75 0.15 55 / 0.3)" : "oklch(0.70 0.18 145 / 0.3)"}`,
            }}
          >
            {isBi ? "BISMUTH" : "MAGNESIUM"}
          </span>
          <button
            onClick={onClose}
            className="text-[11px] transition-colors"
            style={{ color: "oklch(0.40 0.01 250)" }}
          >
            ✕
          </button>
        </div>
      </div>
      <p className="text-[11px] leading-relaxed" style={{ color: "oklch(0.55 0.01 250)" }}>
        {compound.description}
      </p>
      <div>
        <div
          className="text-[10px] font-mono uppercase tracking-widest mb-2"
          style={{ color: "oklch(0.45 0.01 250)" }}
        >
          Raman Modes — {compound.modes.length} active
        </div>
        <div className="space-y-0.5">
          {compound.modes.map((mode) => {
            const hasOverlap = overlappingFreqs.has(mode.freq);
            return (
              <div
                key={mode.freq}
                className="flex items-center gap-3 py-1 px-2 rounded-sm"
                style={{
                  background: hasOverlap ? "oklch(0.75 0.22 25 / 0.07)" : "transparent",
                  borderLeft: hasOverlap ? "2px solid oklch(0.75 0.22 25 / 0.5)" : "2px solid transparent",
                }}
              >
                <span
                  className="font-mono font-semibold text-[12px] w-16 text-right shrink-0"
                  style={{ color: getFreqColor(mode.freq) }}
                >
                  {mode.freq}
                </span>
                <span className="font-mono text-[11px] w-14 shrink-0" style={{ color: "oklch(0.50 0.01 250)" }}>
                  {mode.symmetry}
                </span>
                <span className="text-[11px] flex-1 truncate" style={{ color: "oklch(0.50 0.01 250)" }} title={mode.assignment}>
                  {mode.assignment}
                </span>
                {hasOverlap && (
                  <span
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm shrink-0"
                    style={{
                      color: "oklch(0.85 0.18 25)",
                      background: "oklch(0.75 0.22 25 / 0.15)",
                      border: "1px solid oklch(0.75 0.22 25 / 0.3)",
                    }}
                  >
                    OVERLAP
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </InstrumentPanel>
  );
}

// ─── Electrodynamic Properties Panel ──────────────────────────────────────────
function ElectrodynamicPanel({
  selectedBi,
  selectedMg,
  selectedPair,
  overlaps,
}: {
  selectedBi: string | null;
  selectedMg: string | null;
  selectedPair: { bi: string; mg: string } | null;
  overlaps: OverlapPair[];
}) {
  // Data imported from @/lib/electroData (module-level imports above)

  // Build mode-level electrodynamic cards from current overlaps
  const modeCards = useMemo(() => {
    return overlaps.map(ov => {
      const biInsights = getInsightsForOverlap(ov.materialAName, ov.shiftACm1);
      const mgInsights = getInsightsForOverlap(ov.materialBName, ov.shiftBCm1);
      return { overlap: ov, biInsights, mgInsights };
    }).filter(c => c.biInsights.length > 0 || c.mgInsights.length > 0);
  }, [overlaps]);

  const severityColor = (s: "high" | "medium" | "low") => {
    if (s === "high") return { bg: "oklch(0.75 0.22 25 / 0.12)", border: "oklch(0.75 0.22 25 / 0.35)", text: "oklch(0.85 0.15 25)" };
    if (s === "medium") return { bg: "oklch(0.75 0.18 80 / 0.10)", border: "oklch(0.75 0.18 80 / 0.30)", text: "oklch(0.80 0.12 80)" };
    return { bg: "oklch(0.50 0.01 250 / 0.08)", border: "oklch(0.50 0.01 250 / 0.20)", text: "oklch(0.60 0.01 250)" };
  };

  return (
    <div className="space-y-4">
      <p className="text-[11px]" style={{ color: "oklch(0.50 0.01 250)" }}>
        Frequency-specific electrodynamic phenomena at each overlapping mode. Use the frequency range slider above to focus on specific bands. Severity indicates the strength of the electrodynamic effect.
      </p>

      {/* Frequency-specific mode insights */}
      {modeCards.length > 0 && (
        <div className="space-y-3">
          <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: "oklch(0.75 0.18 195)" }}>
            Mode-Specific Electrodynamic Effects ({modeCards.length} modes with known phenomena)
          </div>
          <ScrollArea className="h-[380px]">
            <div className="space-y-2 pr-3">
              {modeCards.map((card, idx) => {
                const avgFreq = (card.overlap.shiftACm1 + card.overlap.shiftBCm1) / 2;
                return (
                  <div
                    key={idx}
                    className="p-3 rounded-sm"
                    style={{
                      background: "oklch(0.13 0.012 250)",
                      border: "1px solid oklch(1 0 0 / 0.08)",
                    }}
                  >
                    {/* Mode header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-semibold" style={{ color: getFreqColor(avgFreq) }}>
                          {card.overlap.shiftACm1} cm⁻¹
                        </span>
                        <span className="text-[10px]" style={{ color: "oklch(0.35 0.01 250)" }}>≈</span>
                        <span className="font-mono text-[10px]" style={{ color: "oklch(0.55 0.01 250)" }}>
                          {(avgFreq * 0.02998).toFixed(2)} THz
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono">
                        <span style={{ color: "oklch(0.80 0.12 55)" }}>{card.overlap.materialAName}</span>
                        <span style={{ color: "oklch(0.30 0.01 250)" }}>↔</span>
                        <span style={{ color: "oklch(0.78 0.14 145)" }}>{card.overlap.materialBName}</span>
                      </div>
                    </div>

                    {/* Bi insights */}
                    {card.biInsights.map((insight, i) => {
                      const colors = severityColor(insight.severity);
                      return (
                        <div
                          key={`bi-${i}`}
                          className="mb-1.5 p-2 rounded-sm"
                          style={{ background: colors.bg, borderLeft: `3px solid ${colors.border}` }}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[10px] font-semibold" style={{ color: colors.text }}>
                              {insight.phenomenon}
                            </span>
                            <span
                              className="text-[9px] font-mono px-1 py-0.5 rounded-sm uppercase"
                              style={{ color: colors.text, background: `${colors.border}`, opacity: 0.8 }}
                            >
                              {insight.severity}
                            </span>
                          </div>
                          <p className="text-[10px] leading-relaxed" style={{ color: "oklch(0.60 0.01 250)" }}>
                            {insight.detail}
                          </p>
                        </div>
                      );
                    })}

                    {/* Mg insights */}
                    {card.mgInsights.map((insight, i) => {
                      const colors = severityColor(insight.severity);
                      return (
                        <div
                          key={`mg-${i}`}
                          className="mb-1.5 p-2 rounded-sm"
                          style={{ background: colors.bg, borderLeft: `3px solid ${colors.border}` }}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[10px] font-semibold" style={{ color: colors.text }}>
                              {insight.phenomenon}
                            </span>
                            <span
                              className="text-[9px] font-mono px-1 py-0.5 rounded-sm uppercase"
                              style={{ color: colors.text, background: `${colors.border}`, opacity: 0.8 }}
                            >
                              {insight.severity}
                            </span>
                          </div>
                          <p className="text-[10px] leading-relaxed" style={{ color: "oklch(0.60 0.01 250)" }}>
                            {insight.detail}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      )}

      {modeCards.length === 0 && (
        <div
          className="p-4 rounded-sm text-center"
          style={{
            background: "oklch(0.13 0.012 250)",
            border: "1px dashed oklch(1 0 0 / 0.10)",
          }}
        >
          <p className="text-[11px]" style={{ color: "oklch(0.45 0.01 250)" }}>
            No frequency-specific electrodynamic insights in the current filter range. Adjust the frequency slider or select different compounds.
          </p>
        </div>
      )}

      {/* Pair-level analysis */}
      {selectedPair && pairProperties[`${selectedPair.bi}-${selectedPair.mg}`] && (
        <div
          className="p-3 rounded-sm"
          style={{
            background: "oklch(0.13 0.012 250)",
            border: "1px solid oklch(0.75 0.18 195 / 0.20)",
          }}
        >
          <div className="text-[10px] font-mono uppercase tracking-widest mb-2" style={{ color: "oklch(0.75 0.18 195)" }}>
            Pair Analysis: {selectedPair.bi} ↔ {selectedPair.mg}
          </div>
          <div className="space-y-2">
            <div>
              <div className="text-[10px] font-mono" style={{ color: "oklch(0.45 0.01 250)" }}>Electrodynamic Contrast</div>
              <div className="text-[11px] mt-1" style={{ color: "oklch(0.65 0.01 250)" }}>
                {pairProperties[`${selectedPair.bi}-${selectedPair.mg}`]?.contrast}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono" style={{ color: "oklch(0.45 0.01 250)" }}>Coupling Opportunity</div>
              <div className="text-[11px] mt-1" style={{ color: "oklch(0.65 0.01 250)" }}>
                {pairProperties[`${selectedPair.bi}-${selectedPair.mg}`]?.opportunity}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Compound-level summary */}
      {(selectedBi || selectedMg) && (
        <div className="space-y-2">
          {selectedBi && electroProperties[selectedBi] && (
            <div
              className="p-3 rounded-sm"
              style={{
                background: "oklch(0.13 0.012 250)",
                border: "1px solid oklch(1 0 0 / 0.08)",
              }}
            >
              <div className="text-[10px] font-mono uppercase tracking-widest mb-2" style={{ color: "oklch(0.85 0.12 55)" }}>
                {selectedBi} — Compound Summary
              </div>
              <div className="space-y-1.5">
                {electroProperties[selectedBi].map((prop, idx) => (
                  <div key={idx} className="text-[10px] space-y-0.5">
                    <div className="font-mono" style={{ color: "oklch(0.75 0.18 195)" }}>
                      {prop.property}
                    </div>
                    <div style={{ color: "oklch(0.65 0.01 250)" }}>
                      <span className="font-mono" style={{ color: "oklch(0.50 0.01 250)" }}>
                        {prop.value}
                      </span>
                      {" — "}
                      {prop.significance}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {selectedMg && electroProperties[selectedMg] && (
            <div
              className="p-3 rounded-sm"
              style={{
                background: "oklch(0.13 0.012 250)",
                border: "1px solid oklch(1 0 0 / 0.08)",
              }}
            >
              <div className="text-[10px] font-mono uppercase tracking-widest mb-2" style={{ color: "oklch(0.82 0.14 145)" }}>
                {selectedMg} — Compound Summary
              </div>
              <div className="space-y-1.5">
                {electroProperties[selectedMg].map((prop, idx) => (
                  <div key={idx} className="text-[10px] space-y-0.5">
                    <div className="font-mono" style={{ color: "oklch(0.75 0.18 195)" }}>
                      {prop.property}
                    </div>
                    <div style={{ color: "oklch(0.65 0.01 250)" }}>
                      <span className="font-mono" style={{ color: "oklch(0.50 0.01 250)" }}>
                        {prop.value}
                      </span>
                      {" — "}
                      {prop.significance}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Home() {
  const [selectedBi, setSelectedBi] = useState<string | null>(null);
  const [selectedMg, setSelectedMg] = useState<string | null>(null);
  const [selectedPair, setSelectedPair] = useState<{ bi: string; mg: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"spectral" | "matrix" | "scatter" | "table" | "electro">("spectral");
  const [detailCompound, setDetailCompound] = useState<string | null>(null);
  const [toleranceCm1, setToleranceCm1] = useState(TOLERANCE);
  const [freqRange, setFreqRange] = useState<[number, number]>([0, DATA_FREQUENCY_MAX]);
  const allPairwiseMatches = useMemo(() => computeBiMgMatches(toleranceCm1), [toleranceCm1]);
  const allOverlaps = useMemo(() => allPairwiseMatches
    .map(projectBiMgMatch)
    .sort((left, right) => left.materialAName.localeCompare(right.materialAName) || left.shiftACm1 - right.shiftACm1), [allPairwiseMatches]);
  const pairSummary = useMemo(() => getOverlappingPairs(allOverlaps), [allOverlaps]);

  const filteredOverlaps = useMemo(() => {
    let result = allOverlaps;
    if (selectedPair) {
      result = result.filter(
        (ov) => ov.materialAName === selectedPair.bi && ov.materialBName === selectedPair.mg
      );
    } else {
      result = result.filter(
        (ov) =>
          (!selectedBi || ov.materialAName === selectedBi) &&
          (!selectedMg || ov.materialBName === selectedMg)
      );
    }
    // Apply frequency range filter
    result = result.filter(
      (ov) => {
        const avgFreq = (ov.shiftACm1 + ov.shiftBCm1) / 2;
        return avgFreq >= freqRange[0] && avgFreq <= freqRange[1];
      }
    );
    return result;
  }, [allOverlaps, selectedBi, selectedMg, selectedPair, freqRange]);

  const filteredPairwiseMatches = useMemo(() => {
    const selectedMaterialAId = selectedBi ? biMgMaterialIdByName.get(selectedBi) : undefined;
    const selectedMaterialBId = selectedMg ? biMgMaterialIdByName.get(selectedMg) : undefined;
    const activeMaterialAId = selectedPair ? biMgMaterialIdByName.get(selectedPair.bi) : undefined;
    const activeMaterialBId = selectedPair ? biMgMaterialIdByName.get(selectedPair.mg) : undefined;
    return allPairwiseMatches.filter((match) => {
      if (selectedPair) {
        if (match.materialAId !== activeMaterialAId || match.materialBId !== activeMaterialBId) return false;
      } else if (
        (selectedMaterialAId && match.materialAId !== selectedMaterialAId) ||
        (selectedMaterialBId && match.materialBId !== selectedMaterialBId)
      ) return false;
      return match.centerShiftCm1 >= freqRange[0] && match.centerShiftCm1 <= freqRange[1];
    });
  }, [allPairwiseMatches, selectedBi, selectedMg, selectedPair, freqRange]);

  const handleSelectPair = (bi: string, mg: string) => {
    if (selectedPair?.bi === bi && selectedPair?.mg === mg) {
      setSelectedPair(null);
      setSelectedBi(null);
      setSelectedMg(null);
    } else {
      setSelectedPair({ bi, mg });
      setSelectedBi(bi);
      setSelectedMg(mg);
    }
  };

  const clearFilters = () => {
    setSelectedBi(null);
    setSelectedMg(null);
    setSelectedPair(null);
  };

  // ─── Export Handlers ──────────────────────────────────────────────────────────
  const electrodynamicAnnotations = useMemo<ElectrodynamicAnnotations>(() => {
    const annotations: Record<string, Array<{ materialId: string; phenomenon: string; severity: string; detail: string }>> = {};
    for (const match of filteredPairwiseMatches) {
      const materialA = biMgMaterialById.get(match.materialAId);
      const materialB = biMgMaterialById.get(match.materialBId);
      annotations[match.id] = [
        ...(materialA ? getInsightsForOverlap(materialA.name, match.modeA.shiftCm1).map((insight) => ({ materialId: materialA.id, phenomenon: insight.phenomenon, severity: insight.severity, detail: insight.detail })) : []),
        ...(materialB ? getInsightsForOverlap(materialB.name, match.modeB.shiftCm1).map((insight) => ({ materialId: materialB.id, phenomenon: insight.phenomenon, severity: insight.severity, detail: insight.detail })) : []),
      ];
    }
    return annotations;
  }, [filteredPairwiseMatches]);

  const comparisonExportBase = useMemo<Omit<ComparisonExportInput, "generatedAt">>(() => {
    const activeMaterialAId = selectedPair ? biMgMaterialIdByName.get(selectedPair.bi) : undefined;
    const activeMaterialBId = selectedPair ? biMgMaterialIdByName.get(selectedPair.mg) : undefined;
    return {
      schemaVersion: "2.0.0",
      corpusVersion: CORPUS_VERSION,
      presetId: biMgPreset.id,
      selectedMaterials: biMgMaterialPhases,
      activePair: activeMaterialAId && activeMaterialBId ? [activeMaterialAId, activeMaterialBId] : undefined,
      frequencyRangeCm1: freqRange,
      toleranceCm1,
      minimumParticipants: 2,
      propertyFilters: [],
      propertyFilterLogic: "all",
      pairwiseMatches: filteredPairwiseMatches,
      sharedBands: [],
      electrodynamicAnnotations,
      sourceIds: [],
    };
  }, [electrodynamicAnnotations, filteredPairwiseMatches, freqRange, selectedPair, toleranceCm1]);

  const handleExportCSV = useCallback(() => {
    const csv = serializeComparisonCsv({ ...comparisonExportBase, generatedAt: new Date().toISOString() });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "raman_overlaps.csv"; a.click();
    URL.revokeObjectURL(url);
  }, [comparisonExportBase]);

  const handleExportJSON = useCallback(() => {
    const data = {
      title: "Raman Mode Overlap Explorer",
      ...buildComparisonExportPayload({ ...comparisonExportBase, generatedAt: new Date().toISOString() }),
      materials: biMgMaterialPhases.map((material) => ({ ...material, electrodynamics: electroProperties[material.name] || [] })),
      spectra: biMgSpectra,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "raman_overlaps.json"; a.click();
    URL.revokeObjectURL(url);
  }, [comparisonExportBase]);

  const handleDownloadOffline = useCallback(() => {
    // Serialize all data for embedding in the offline HTML
    const serialized = JSON.stringify({
      META: buildComparisonExportPayload({ ...comparisonExportBase, generatedAt: new Date().toISOString() }),
      BC: bismuthCompounds.map(c => ({ name: c.name, formula: c.formula, modes: c.modes })),
      MC: magnesiumCompounds.map(c => ({ name: c.name, formula: c.formula, modes: c.modes })),
      OV: allOverlaps,
      MI: modeInsights,
      EP: electroProperties,
      TOL: toleranceCm1,
      MAX_FREQ: DATA_FREQUENCY_MAX,
    });

    // Build offline HTML using array join to avoid template literal nesting issues
    const parts: string[] = [];
    parts.push('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/>');
    parts.push('<meta name="viewport" content="width=device-width,initial-scale=1.0"/>');
    parts.push('<title>Raman Mode Overlap Explorer \u2014 Offline</title>');
    parts.push('<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Serif:wght@500;600&display=swap" rel="stylesheet"/>');
    parts.push('<style>');
    parts.push('*{box-sizing:border-box;margin:0;padding:0}');
    parts.push("body{background:#1a1d2e;color:#c8cad0;font-family:'IBM Plex Sans',system-ui,sans-serif;font-size:13px;line-height:1.5}");
    parts.push('.container{max-width:1400px;margin:0 auto;padding:20px}');
    parts.push('header{background:#1e2136;border-bottom:1px solid rgba(255,255,255,0.1);padding:16px 24px;display:flex;align-items:center;justify-content:space-between}');
    parts.push("h1{font-family:'IBM Plex Serif',serif;font-size:18px;color:#e8eaf0}");
    parts.push(".subtitle{font-family:'IBM Plex Mono',monospace;font-size:10px;color:rgba(100,210,210,0.7);text-transform:uppercase;letter-spacing:0.1em}");
    parts.push(".stats{font-family:'IBM Plex Mono',monospace;font-size:11px;color:#666}.stats span{font-weight:600}");
    parts.push('.tabs{display:flex;gap:2px;margin:20px 0 16px;border-bottom:1px solid rgba(255,255,255,0.08)}');
    parts.push(".tab{padding:8px 16px;font-family:'IBM Plex Mono',monospace;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;cursor:pointer;border-bottom:2px solid transparent;color:#666;transition:all 0.2s}");
    parts.push('.tab:hover{color:#aaa}.tab.active{color:#64d2d2;border-bottom-color:#64d2d2}');
    parts.push('.panel{display:none}.panel.active{display:block}');
    parts.push('table{width:100%;border-collapse:collapse;font-size:11px}');
    parts.push("th{background:#1e2136;font-family:'IBM Plex Mono',monospace;font-size:10px;text-transform:uppercase;letter-spacing:0.05em;padding:8px 12px;text-align:left;color:#64d2d2;border-bottom:1px solid rgba(255,255,255,0.1)}");
    parts.push('td{padding:6px 12px;border-bottom:1px solid rgba(255,255,255,0.05)}');
    parts.push('tr:hover td{background:rgba(100,210,210,0.03)}');
    parts.push('.bi{color:#fbbf24}.mg{color:#34d399}.freq{font-family:monospace;font-weight:500}');
    parts.push('.severity-high{color:#f87171;font-weight:600}.severity-medium{color:#fbbf24}.severity-low{color:#666}');
    parts.push('.insight-card{margin:8px 0;padding:10px 14px;border-radius:4px;border:1px solid rgba(255,255,255,0.08);background:#1e2136}');
    parts.push('.insight-card h4{font-size:12px;margin-bottom:4px}.insight-card p{font-size:11px;color:#888;line-height:1.5}');
    parts.push('.compound-section{margin:16px 0;padding:12px;background:#1e2136;border:1px solid rgba(255,255,255,0.08);border-radius:4px}');
    parts.push(".compound-section h3{font-family:'IBM Plex Mono',monospace;font-size:12px;margin-bottom:8px}");
    parts.push('.prop-row{display:flex;gap:8px;padding:4px 0;font-size:11px;border-bottom:1px solid rgba(255,255,255,0.04)}');
    parts.push('.prop-name{color:#64d2d2;min-width:180px;font-family:monospace}.prop-val{color:#aaa;min-width:150px}.prop-sig{color:#666}');
    parts.push('.filter-bar{display:flex;gap:12px;align-items:center;margin-bottom:16px;flex-wrap:wrap}');
    parts.push('.filter-bar select,.filter-bar input{background:#1e2136;color:#ccc;border:1px solid rgba(255,255,255,0.15);padding:4px 8px;border-radius:3px;font-size:11px;font-family:monospace}');
    parts.push('.filter-bar label{font-size:10px;font-family:monospace;color:#666;text-transform:uppercase}');
    parts.push('</style></head><body>');
    parts.push('<header><div><h1>Raman Mode Overlap Explorer</h1><div class="subtitle">Bismuth \u00b7 Magnesium \u00b7 Compounds \u2014 Offline</div></div>');
    parts.push('<div class="stats"><span class="bi" id="stat-overlaps"></span> overlapping modes \u00b7 <span class="bi" id="stat-bi"></span> Bi \u00b7 <span class="mg" id="stat-mg"></span> Mg \u00b7 \u00b1<span id="stat-tol"></span> cm\u207b\u00b9</div></header>');
    parts.push('<div class="container">');
    parts.push('<div class="filter-bar">');
    parts.push('<div><label>Bi Compound</label><br/><select id="filterBi"><option value="">All Bismuth</option></select></div>');
    parts.push('<div><label>Mg Compound</label><br/><select id="filterMg"><option value="">All Magnesium</option></select></div>');
    parts.push('<div><label>Min Freq (cm\u207b\u00b9)</label><br/><input type="number" id="filterMin" value="0" min="0" max="' + DATA_FREQUENCY_MAX + '" style="width:70px"/></div>');
    parts.push('<div><label>Max Freq (cm\u207b\u00b9)</label><br/><input type="number" id="filterMax" value="' + DATA_FREQUENCY_MAX + '" min="0" max="' + DATA_FREQUENCY_MAX + '" style="width:70px"/></div>');
    parts.push('</div>');
    parts.push('<div class="tabs">');
    parts.push('<div class="tab active" data-tab="overlaps">Mode Overlaps</div>');
    parts.push('<div class="tab" data-tab="electro">Electrodynamic Insights</div>');
    parts.push('<div class="tab" data-tab="compounds">Compound Properties</div>');
    parts.push('</div>');
    parts.push('<div class="panel active" id="panel-overlaps">');
    parts.push('<table><thead><tr><th>Bi Compound</th><th>Bi Freq (cm\u207b\u00b9)</th><th>Bi Freq (THz)</th><th>Bi Mode</th><th>Mg Compound</th><th>Mg Freq (cm\u207b\u00b9)</th><th>Mg Freq (THz)</th><th>Mg Mode</th><th>\u0394</th></tr></thead><tbody id="overlap-tbody"></tbody></table>');
    parts.push('</div>');
    parts.push('<div class="panel" id="panel-electro"><div id="electro-content"></div></div>');
    parts.push('<div class="panel" id="panel-compounds"><div id="compounds-content"></div></div>');
    parts.push('</div>');
    parts.push('<script>');
    parts.push('const D=' + serialized + ';');
    parts.push('const {BC,MC,OV,MI,EP,TOL,MAX_FREQ}=D;');
    parts.push('document.getElementById("stat-overlaps").textContent=OV.length;');
    parts.push('document.getElementById("stat-bi").textContent=BC.length;');
    parts.push('document.getElementById("stat-mg").textContent=MC.length;');
    parts.push('document.getElementById("stat-tol").textContent=TOL;');
    parts.push('const selBi=document.getElementById("filterBi"),selMg=document.getElementById("filterMg");');
    parts.push('BC.forEach(c=>{const o=document.createElement("option");o.value=c.name;o.textContent=c.name;selBi.appendChild(o);});');
    parts.push('MC.forEach(c=>{const o=document.createElement("option");o.value=c.name;o.textContent=c.name;selMg.appendChild(o);});');
    parts.push('document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));document.querySelectorAll(".panel").forEach(x=>x.classList.remove("active"));t.classList.add("active");document.getElementById("panel-"+t.dataset.tab).classList.add("active");}));');
    parts.push('function gI(c,f){return(MI[c]||[]).filter(i=>f>=i.freqRange[0]&&f<=i.freqRange[1]);}');
    parts.push('function render(){');
    parts.push('const bi=selBi.value,mg=selMg.value,min=+document.getElementById("filterMin").value||0,max=+document.getElementById("filterMax").value||MAX_FREQ;');
    parts.push('const f=OV.filter(ov=>{if(bi&&ov.materialAName!==bi)return false;if(mg&&ov.materialBName!==mg)return false;const avg=(ov.shiftACm1+ov.shiftBCm1)/2;return avg>=min&&avg<=max;});');
    parts.push('document.getElementById("overlap-tbody").innerHTML=f.map(ov=>"<tr><td class=\'bi\'>"+ov.materialAName+"</td><td class=\'freq\'>"+ov.shiftACm1+"</td><td class=\'freq\'>"+(ov.shiftACm1*0.02998).toFixed(2)+"</td><td>"+ov.symmetryA+" "+ov.assignmentA+"</td><td class=\'mg\'>"+ov.materialBName+"</td><td class=\'freq\'>"+ov.shiftBCm1+"</td><td class=\'freq\'>"+(ov.shiftBCm1*0.02998).toFixed(2)+"</td><td>"+ov.symmetryB+" "+ov.assignmentB+"</td><td class=\'freq\'>"+ov.deltaCm1+"</td></tr>").join("");');
    parts.push('document.getElementById("electro-content").innerHTML=f.map(ov=>{const b=gI(ov.materialAName,ov.shiftACm1),m=gI(ov.materialBName,ov.shiftBCm1);if(!b.length&&!m.length)return"";return"<div class=\'insight-card\'><h4><span class=\'bi\'>"+ov.materialAName+"</span> ("+ov.shiftACm1+" cm\u207b\u00b9 / "+(ov.shiftACm1*0.02998).toFixed(2)+" THz) \u2194 <span class=\'mg\'>"+ov.materialBName+"</span> ("+ov.shiftBCm1+" cm\u207b\u00b9 / "+(ov.shiftBCm1*0.02998).toFixed(2)+" THz)</h4>"+[...b,...m].map(i=>"<p><span class=\'severity-"+i.severity+"\'>["+i.severity.toUpperCase()+"]</span> <strong>"+i.phenomenon+"</strong> \u2014 "+i.detail+"</p>").join("")+"</div>";}).filter(Boolean).join("");');
    parts.push('}');
    parts.push('document.getElementById("compounds-content").innerHTML=[...BC,...MC].map(c=>{const p=EP[c.name];if(!p)return"";return"<div class=\'compound-section\'><h3>"+c.name+" ("+c.formula+")</h3>"+p.map(x=>"<div class=\'prop-row\'><span class=\'prop-name\'>"+x.property+"</span><span class=\'prop-val\'>"+x.value+"</span><span class=\'prop-sig\'>"+x.significance+"</span></div>").join("")+"</div>";}).filter(Boolean).join("");');
    parts.push('selBi.addEventListener("change",render);selMg.addEventListener("change",render);');
    parts.push('document.getElementById("filterMin").addEventListener("input",render);document.getElementById("filterMax").addEventListener("input",render);');
    parts.push('render();');
    parts.push('<\/script></body></html>');

    const offlineHtml = parts.join("\n");
    const blob = new Blob([offlineHtml], { type: "text/html;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "raman_overlap_explorer_offline.html"; a.click();
    URL.revokeObjectURL(url);
  }, [allOverlaps, comparisonExportBase, toleranceCm1]);

  const handlePrintView = useCallback(() => {
    const data = filteredOverlaps;
    const rows = data.map(ov =>
      "<tr><td>" + ov.materialAName + "</td><td>" + ov.shiftACm1 + "</td><td>" + (ov.shiftACm1 * 0.02998).toFixed(2) +
      "</td><td>" + ov.symmetryA + " " + ov.assignmentA +
      "</td><td>" + ov.materialBName + "</td><td>" + ov.shiftBCm1 + "</td><td>" + (ov.shiftBCm1 * 0.02998).toFixed(2) +
      "</td><td>" + ov.symmetryB + " " + ov.assignmentB + "</td><td>" + ov.deltaCm1 + "</td></tr>"
    ).join("\n");

    const insightCards = data.map(ov => {
      const biIns = getInsightsForOverlap(ov.materialAName, ov.shiftACm1);
      const mgIns = getInsightsForOverlap(ov.materialBName, ov.shiftBCm1);
      if (!biIns.length && !mgIns.length) return "";
      const cards = [...biIns, ...mgIns].map(ins =>
        '<div class="insight-card ' + ins.severity + '"><span class="insight-title">' + ins.phenomenon + '</span>' +
        '<span class="severity ' + ins.severity + '">' + ins.severity.toUpperCase() + '</span>' +
        '<div class="insight-detail">' + ins.detail + '</div></div>'
      ).join("\n");
      return '<div class="section"><h3>' + ov.materialAName + " (" + ov.shiftACm1 + " cm\u207b\u00b9 / " + (ov.shiftACm1 * 0.02998).toFixed(2) + " THz) \u2194 " +
        ov.materialBName + " (" + ov.shiftBCm1 + " cm\u207b\u00b9 / " + (ov.shiftBCm1 * 0.02998).toFixed(2) + " THz)</h3>" + cards + "</div>";
    }).filter(Boolean).join("\n");

    const compoundSections = [...bismuthCompounds, ...magnesiumCompounds].map(c => {
      const props = electroProperties[c.name];
      if (!props) return "";
      return '<div class="section"><h3>' + c.name + " (" + c.formula + ")</h3>" +
        "<table><thead><tr><th>Property</th><th>Value</th><th>Significance</th></tr></thead><tbody>" +
        props.map(p => "<tr><td>" + p.property + "</td><td>" + p.value + "</td><td>" + p.significance + "</td></tr>").join("") +
        "</tbody></table></div>";
    }).filter(Boolean).join("\n");

    const printParts: string[] = [];
    printParts.push('<!DOCTYPE html><html><head><meta charset="UTF-8"/>');
    printParts.push('<title>Raman Mode Overlaps \u2014 Print View</title>');
    printParts.push('<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Serif:wght@500;600&display=swap" rel="stylesheet"/>');
    printParts.push('<style>*{box-sizing:border-box;margin:0;padding:0}');
    printParts.push("body{background:#fff;color:#1a1a2e;font-family:'IBM Plex Sans',system-ui,sans-serif;font-size:10pt;line-height:1.5;padding:24pt}");
    printParts.push("h1{font-family:'IBM Plex Serif',serif;font-size:16pt;margin-bottom:4pt}");
    printParts.push("h2{font-family:'IBM Plex Serif',serif;font-size:12pt;margin:16pt 0 8pt;border-bottom:1px solid #ddd;padding-bottom:4pt}");
    printParts.push("h3{font-family:'IBM Plex Mono',monospace;font-size:10pt;margin:8pt 0 4pt}");
    printParts.push('table{width:100%;border-collapse:collapse;font-size:9pt;margin:8pt 0}');
    printParts.push("th{background:#f0f4f8;font-family:'IBM Plex Mono',monospace;font-size:8pt;text-transform:uppercase;padding:4pt 6pt;text-align:left;border-bottom:1.5pt solid #ccc}");
    printParts.push('td{padding:3pt 6pt;border-bottom:0.5pt solid #eee}');
    printParts.push('.section{margin:10pt 0;padding:8pt;border:0.5pt solid #ddd;border-radius:3pt}');
    printParts.push('.insight-card{margin:4pt 0;padding:6pt 8pt;border-left:3pt solid #ddd;background:#f8f9fa}');
    printParts.push('.insight-card.high{border-left-color:#dc2626}.insight-card.medium{border-left-color:#d97706}.insight-card.low{border-left-color:#9ca3af}');
    printParts.push('.insight-title{font-weight:600;font-size:9.5pt}');
    printParts.push('.severity{font-family:monospace;font-size:8pt;margin-left:8pt;text-transform:uppercase}');
    printParts.push('.severity.high{color:#dc2626}.severity.medium{color:#d97706}.severity.low{color:#9ca3af}');
    printParts.push('.insight-detail{font-size:9pt;color:#555;margin-top:2pt}');
    printParts.push(".meta{font-family:'IBM Plex Mono',monospace;font-size:8pt;color:#888;margin-bottom:12pt}");
    printParts.push('@media print{body{padding:12pt}}</style></head><body>');
    printParts.push('<h1>Raman Mode Overlap Explorer</h1>');
    printParts.push('<div class="meta">Bismuth vs. Magnesium Compounds \u00b7 \u00b1' + toleranceCm1 + ' cm\u207b\u00b9 tolerance \u00b7 ' + data.length + ' overlapping modes \u00b7 Generated ' + new Date().toLocaleDateString() + '</div>');
    printParts.push('<h2>1. Overlapping Mode Pairs</h2>');
    printParts.push('<table><thead><tr><th>Bi Compound</th><th>Bi Freq (cm\u207b\u00b9)</th><th>Bi Freq (THz)</th><th>Bi Mode</th><th>Mg Compound</th><th>Mg Freq (cm\u207b\u00b9)</th><th>Mg Freq (THz)</th><th>Mg Mode</th><th>\u0394</th></tr></thead><tbody>' + rows + '</tbody></table>');
    printParts.push('<h2>2. Electrodynamic Insights by Mode</h2>');
    printParts.push(insightCards);
    printParts.push('<h2>3. Compound Properties Summary</h2>');
    printParts.push(compoundSections);
    printParts.push('</body></html>');

    const printHtml = printParts.join("\n");
    const blob = new Blob([printHtml], { type: "text/html;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  }, [filteredOverlaps, toleranceCm1]);


  const tabs = [
    { id: "spectral" as const, label: "Spectral View" },
    { id: "matrix" as const, label: "Overlap Matrix" },
    { id: "scatter" as const, label: "Scatter Plot" },
    { id: "table" as const, label: "Mode Table" },
    { id: "electro" as const, label: "Electrodynamic Properties" },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background: "oklch(0.11 0.012 250)",
        fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
      }}
    >
      {/* ── Header ── */}
      <header
        className="shrink-0 flex items-center justify-between px-5 py-2.5"
        style={{
          background: "oklch(0.13 0.012 250)",
          borderBottom: "1px solid oklch(1 0 0 / 0.10)",
          boxShadow: "0 1px 0 oklch(0.75 0.18 195 / 0.08)",
        }}
      >
        {/* Wordmark */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 flex items-center justify-center rounded-sm shrink-0"
            style={{
              background: "oklch(0.75 0.18 195 / 0.10)",
              border: "1px solid oklch(0.75 0.18 195 / 0.25)",
              boxShadow: "0 0 12px oklch(0.75 0.18 195 / 0.15)",
            }}
          >
            <svg width="22" height="20" viewBox="0 0 22 20" fill="none">
              {/* Gaussian peak — laser line icon */}
              <path
                d="M1 17 C4 17 6 4 11 3 C16 4 18 17 21 17"
                stroke="oklch(0.75 0.18 195)"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
              />
              <line x1="1" y1="17" x2="21" y2="17" stroke="oklch(0.75 0.18 195 / 0.3)" strokeWidth="0.75" />
              <circle cx="11" cy="3" r="1.5" fill="oklch(0.75 0.18 195)" />
              {/* Second smaller peak */}
              <path
                d="M5 17 C6.5 17 7.5 12 8.5 11.5 C9.5 12 10 17 11.5 17"
                stroke="oklch(0.75 0.15 55 / 0.6)"
                strokeWidth="1"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div
              className="font-semibold leading-tight"
              style={{
                fontFamily: "'IBM Plex Serif', serif",
                fontSize: 14,
                color: "oklch(0.92 0.005 250)",
                letterSpacing: "0.01em",
              }}
            >
              Raman Mode Overlap Explorer
            </div>
            <div
              className="font-mono text-[10px] tracking-wider uppercase"
              style={{ color: "oklch(0.75 0.18 195 / 0.7)" }}
            >
              Bismuth · Magnesium · Compounds
            </div>
          </div>
        </div>

        {/* Header stats */}
        <div
          className="flex items-center gap-5 font-mono text-[11px]"
          style={{ color: "oklch(0.45 0.01 250)" }}
        >
          <div>
            <span style={{ color: "#fb923c", fontWeight: 600 }}>{allOverlaps.length}</span>
            {" "}overlapping modes
          </div>
          <div>
            <span style={{ color: "#fbbf24", fontWeight: 600 }}>{bismuthCompounds.length}</span>
            {" "}Bi compounds
          </div>
          <div>
            <span style={{ color: "#34d399", fontWeight: 600 }}>{magnesiumCompounds.length}</span>
            {" "}Mg compounds
          </div>
          {/* Export buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleExportCSV}
              className="px-2 py-0.5 rounded-sm font-mono text-[10px] transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "oklch(0.75 0.15 55 / 0.10)", border: "1px solid oklch(0.75 0.15 55 / 0.25)", color: "oklch(0.75 0.15 55 / 0.9)" }}
            >
              ↓ CSV
            </button>
            <button
              onClick={handleExportJSON}
              className="px-2 py-0.5 rounded-sm font-mono text-[10px] transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "oklch(0.75 0.18 195 / 0.10)", border: "1px solid oklch(0.75 0.18 195 / 0.25)", color: "oklch(0.75 0.18 195 / 0.9)" }}
            >
              ↓ JSON
            </button>
            <button
              onClick={handleDownloadOffline}
              className="px-2 py-0.5 rounded-sm font-mono text-[10px] transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "oklch(0.82 0.14 145 / 0.10)", border: "1px solid oklch(0.82 0.14 145 / 0.25)", color: "oklch(0.82 0.14 145 / 0.9)" }}
            >
              ↓ Offline
            </button>
            <button
              onClick={handlePrintView}
              className="px-2 py-0.5 rounded-sm font-mono text-[10px] transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "oklch(0.50 0.01 250 / 0.15)", border: "1px solid oklch(1 0 0 / 0.12)", color: "oklch(0.70 0.01 250)" }}
            >
              ⎙ Print
            </button>
          </div>
          <div
            className="px-2 py-0.5 rounded-sm"
            style={{
              background: "oklch(0.75 0.18 195 / 0.08)",
              border: "1px solid oklch(0.75 0.18 195 / 0.2)",
              color: "oklch(0.75 0.18 195 / 0.8)",
            }}
          >
            ±{toleranceCm1} cm⁻¹ tolerance
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar ── */}
        <aside
          className="w-52 shrink-0 flex flex-col overflow-hidden"
          style={{
            background: "oklch(0.125 0.012 250)",
            borderRight: "1px solid oklch(1 0 0 / 0.08)",
          }}
        >
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-4">
              {/* Bismuth filter */}
              <div>
                <div
                  className="text-[10px] font-mono tracking-widest uppercase px-1 mb-2 flex items-center gap-2"
                  style={{ color: "oklch(0.75 0.15 55 / 0.7)" }}
                >
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "oklch(0.75 0.15 55)" }} />
                  Bismuth
                </div>
                <div className="space-y-px">
                  {bismuthCompounds.map((c) => {
                    const overlapCount = allOverlaps.filter((ov) => ov.materialAName === c.name).length;
                    const isActive = selectedBi === c.name;
                    return (
                      <button
                        key={c.name}
                        onClick={() => {
                          setSelectedPair(null);
                          setSelectedBi(isActive ? null : c.name);
                          setDetailCompound(c.name);
                        }}
                        className="w-full flex items-center justify-between px-2 py-1.5 rounded-sm text-left transition-all duration-150"
                        style={{
                          background: isActive ? `${c.color}15` : "transparent",
                          borderLeft: `2px solid ${isActive ? c.color : "transparent"}`,
                        }}
                      >
                        <span
                          className="font-mono text-[11px] truncate"
                          style={{ color: isActive ? c.color : "oklch(0.55 0.01 250)" }}
                        >
                          {c.name}
                        </span>
                        {overlapCount > 0 && (
                          <span
                            className="font-mono text-[10px] shrink-0 ml-1"
                            style={{ color: "oklch(0.75 0.22 25 / 0.6)" }}
                          >
                            {overlapCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ height: 1, background: "oklch(1 0 0 / 0.07)" }} />

              {/* Magnesium filter */}
              <div>
                <div
                  className="text-[10px] font-mono tracking-widest uppercase px-1 mb-2 flex items-center gap-2"
                  style={{ color: "oklch(0.70 0.18 145 / 0.7)" }}
                >
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: "oklch(0.70 0.18 145)" }} />
                  Magnesium
                </div>
                <div className="space-y-px">
                  {magnesiumCompounds.map((c) => {
                    const overlapCount = allOverlaps.filter((ov) => ov.materialBName === c.name).length;
                    const isActive = selectedMg === c.name;
                    return (
                      <button
                        key={c.name}
                        onClick={() => {
                          setSelectedPair(null);
                          setSelectedMg(isActive ? null : c.name);
                          setDetailCompound(c.name);
                        }}
                        className="w-full flex items-center justify-between px-2 py-1.5 rounded-sm text-left transition-all duration-150"
                        style={{
                          background: isActive ? `${c.color}15` : "transparent",
                          borderLeft: `2px solid ${isActive ? c.color : "transparent"}`,
                        }}
                      >
                        <span
                          className="font-mono text-[11px] truncate"
                          style={{ color: isActive ? c.color : "oklch(0.55 0.01 250)" }}
                        >
                          {c.name}
                        </span>
                        {overlapCount > 0 && (
                          <span
                            className="font-mono text-[10px] shrink-0 ml-1"
                            style={{ color: "oklch(0.70 0.18 145 / 0.6)" }}
                          >
                            {overlapCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(selectedBi || selectedMg || selectedPair) && (
                <>
                  <div style={{ height: 1, background: "oklch(1 0 0 / 0.07)" }} />
                  <button
                    onClick={clearFilters}
                    className="w-full text-[11px] font-mono transition-colors py-1 text-center"
                    style={{ color: "oklch(0.45 0.01 250)" }}
                  >
                    ✕ clear filters
                  </button>
                </>
              )}
            </div>
          </ScrollArea>

          {/* Sidebar footer — top pairs */}
          <div
            className="p-3 space-y-1.5"
            style={{ borderTop: "1px solid oklch(1 0 0 / 0.08)" }}
          >
            <div
              className="text-[10px] font-mono uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.40 0.01 250)" }}
            >
              Top Pairs
            </div>
            {pairSummary.slice(0, 3).map((p) => (
              <button
                key={`${p.materialAName}||${p.materialBName}`}
                onClick={() => handleSelectPair(p.materialAName, p.materialBName)}
                className="w-full text-left transition-colors"
              >
                <div className="flex items-center gap-1 text-[10px] font-mono">
                  <span style={{ color: "oklch(0.75 0.12 55 / 0.8)" }}>{p.materialAName}</span>
                  <span style={{ color: "oklch(0.30 0.01 250)" }}>↔</span>
                  <span style={{ color: "oklch(0.70 0.14 145 / 0.8)" }}>{p.materialBName}</span>
                  <span style={{ color: "#fb923c", marginLeft: 2 }}>×{p.count}</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* ── Main Content ── */}
        <main className="flex-1 overflow-auto p-4 space-y-4">
          {/* Active filter banner */}
          {(selectedBi || selectedMg || selectedPair) && (
            <div
              className="rounded-sm px-4 py-2 flex items-center justify-between text-xs font-mono"
              style={{
                background: "oklch(0.75 0.22 25 / 0.07)",
                border: "1px solid oklch(0.75 0.22 25 / 0.22)",
              }}
            >
              <div className="flex items-center gap-2">
                <span style={{ color: "#fb923c" }}>FILTER</span>
                {selectedBi && (
                  <span
                    className="px-1.5 py-0.5 rounded-sm"
                    style={{
                      color: "oklch(0.85 0.12 55)",
                      background: "oklch(0.75 0.15 55 / 0.15)",
                      border: "1px solid oklch(0.75 0.15 55 / 0.3)",
                    }}
                  >
                    {selectedBi}
                  </span>
                )}
                {selectedBi && selectedMg && <span style={{ color: "oklch(0.35 0.01 250)" }}>↔</span>}
                {selectedMg && (
                  <span
                    className="px-1.5 py-0.5 rounded-sm"
                    style={{
                      color: "oklch(0.82 0.14 145)",
                      background: "oklch(0.70 0.18 145 / 0.15)",
                      border: "1px solid oklch(0.70 0.18 145 / 0.3)",
                    }}
                  >
                    {selectedMg}
                  </span>
                )}
                <span style={{ color: "oklch(0.45 0.01 250)" }}>
                  {filteredOverlaps.length} mode{filteredOverlaps.length !== 1 ? "s" : ""}
                </span>
              </div>
              <button
                onClick={clearFilters}
                className="transition-colors"
                style={{ color: "oklch(0.40 0.01 250)" }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-3">
            <ReadoutStat value={allOverlaps.length} label="Overlapping Modes Identified" color="#fb923c" />
            <ReadoutStat value={pairSummary.length} label="Compound Pairs with Overlaps" color="oklch(0.75 0.18 195)" />
            <ReadoutStat value={bismuthCompounds.length} label="Bismuth Compounds Studied" color="#fbbf24" />
            <ReadoutStat value={magnesiumCompounds.length} label="Magnesium Compounds Studied" color="#34d399" />
          </div>

          {/* Comparison controls */}
          <div
            className="rounded-sm px-4 py-3"
            style={{
              background: "oklch(0.13 0.012 250)",
              border: "1px solid oklch(1 0 0 / 0.08)",
            }}
          >
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 shrink-0" htmlFor="tolerance-cm1">
                <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: "oklch(0.50 0.01 250)" }}>Tolerance</span>
                <input
                  id="tolerance-cm1"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={toleranceCm1}
                  onChange={(event) => {
                    const nextTolerance = Number(event.target.value);
                    if (Number.isFinite(nextTolerance) && nextTolerance >= 0) setToleranceCm1(nextTolerance);
                  }}
                  className="w-16 rounded-sm px-2 py-1 text-right font-mono text-[11px] outline-none"
                  style={{ color: "oklch(0.85 0.12 55)", background: "oklch(0.11 0.012 250)", border: "1px solid oklch(0.75 0.15 55 / 0.3)" }}
                />
                <span className="font-mono text-[10px]" style={{ color: "oklch(0.50 0.01 250)" }}>cm⁻¹</span>
              </label>
              <div className="h-6 w-px" style={{ background: "oklch(1 0 0 / 0.08)" }} />
              <div className="text-[10px] font-mono uppercase tracking-widest shrink-0" style={{ color: "oklch(0.50 0.01 250)" }}>
                Freq Range
              </div>
              <div className="flex-1">
                <Slider
                  min={0}
                  max={DATA_FREQUENCY_MAX}
                  step={10}
                  value={freqRange}
                  onValueChange={(val) => setFreqRange(val as [number, number])}
                  className="[&_[data-slot=slider-track]]:bg-[oklch(0.20_0.01_250)] [&_[data-slot=slider-range]]:bg-[oklch(0.75_0.18_195)] [&_[data-slot=slider-thumb]]:border-[oklch(0.75_0.18_195)] [&_[data-slot=slider-thumb]]:bg-[oklch(0.20_0.01_250)]"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[11px]" style={{ color: "oklch(0.75 0.18 195)" }}>
                  {freqRange[0]} – {freqRange[1]} cm⁻¹
                </span>
                <span className="font-mono text-[10px]" style={{ color: "oklch(0.50 0.01 250)" }}>
                  ({(freqRange[0] * 0.02998).toFixed(1)} – {(freqRange[1] * 0.02998).toFixed(1)} THz)
                </span>
                {(freqRange[0] !== 0 || freqRange[1] !== DATA_FREQUENCY_MAX) && (
                  <button
                    onClick={() => setFreqRange([0, DATA_FREQUENCY_MAX])}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm transition-colors"
                    style={{
                      color: "oklch(0.75 0.18 195 / 0.7)",
                      background: "oklch(0.75 0.18 195 / 0.08)",
                      border: "1px solid oklch(0.75 0.18 195 / 0.2)",
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Tab bar */}
          <div
            className="flex gap-0"
            style={{ borderBottom: "1px solid oklch(1 0 0 / 0.10)" }}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-4 py-2 text-[11px] font-mono uppercase tracking-wider transition-all duration-150 -mb-px"
                  style={{
                    color: isActive ? "oklch(0.75 0.18 195)" : "oklch(0.40 0.01 250)",
                    borderBottom: isActive ? "2px solid oklch(0.75 0.18 195)" : "2px solid transparent",
                    background: isActive ? "oklch(0.75 0.18 195 / 0.05)" : "transparent",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab panels */}
          <InstrumentPanel
            label={
              activeTab === "spectral" ? "SPECTRAL · MODE VISUALIZATION" :
              activeTab === "matrix" ? "MATRIX · OVERLAP HEATMAP" :
              activeTab === "scatter" ? "SCATTER · FREQUENCY CORRELATION" :
              activeTab === "table" ? "TABLE · COMPLETE MODE LIST" :
              "ELECTRODYNAMIC · MATERIAL PROPERTIES"
            }
            className="p-5"
          >
            {activeTab === "spectral" && (
              <div>
                <p className="text-[11px] mb-4" style={{ color: "oklch(0.50 0.01 250)" }}>
                  Each vertical line represents a Raman-active mode. Lines with orange glow indicate frequencies within ±{toleranceCm1} cm⁻¹ of a mode in the paired family.
                  {selectedBi || selectedMg ? " Filtered to selected compound(s)." : " Click any compound in the sidebar to filter."}
                </p>
                <SpectralBarChart
                  selectedBi={selectedBi}
                  selectedMg={selectedMg}
                  highlights={filteredOverlaps}
                  toleranceCm1={toleranceCm1}
                  frequencyRangeCm1={freqRange}
                />
              </div>
            )}

            {activeTab === "matrix" && (
              <div>
                <p className="text-[11px] mb-4" style={{ color: "oklch(0.50 0.01 250)" }}>
                  Number of overlapping Raman modes between each Bi–Mg compound pair (within ±{toleranceCm1} cm⁻¹). Intensity encodes count. Click any non-zero cell to filter.
                </p>
                <OverlapMatrix onSelectPair={handleSelectPair} selectedPair={selectedPair} overlaps={allOverlaps} />
              </div>
            )}

            {activeTab === "scatter" && (
              <div>
                <p className="text-[11px] mb-2" style={{ color: "oklch(0.50 0.01 250)" }}>
                  Each point is one overlapping mode pair. Points near the dashed diagonal indicate near-perfect frequency coincidence. Color encodes average frequency.
                  {filteredOverlaps.length < allOverlaps.length ? ` Showing ${filteredOverlaps.length} of ${allOverlaps.length} pairs.` : ""}
                </p>
                <OverlapScatterPlot overlaps={filteredOverlaps} frequencyRangeCm1={freqRange} />
              </div>
            )}

            {activeTab === "table" && (
              <div>
                <p className="text-[11px] mb-3" style={{ color: "oklch(0.50 0.01 250)" }}>
                  {filteredOverlaps.length < allOverlaps.length
                    ? `${filteredOverlaps.length} filtered`
                    : allOverlaps.length}{" "}
                  overlapping mode pairs. Δν = Bi frequency − Mg frequency. Tolerance: ±{toleranceCm1} cm⁻¹.
                </p>
                <ScrollArea className="h-[460px]">
                  <OverlapTable overlaps={filteredOverlaps} />
                </ScrollArea>
              </div>
            )}

            {activeTab === "electro" && (
              <ElectrodynamicPanel selectedBi={selectedBi} selectedMg={selectedMg} selectedPair={selectedPair} overlaps={filteredOverlaps} />
            )}
          </InstrumentPanel>

          {/* Compound detail */}
          {detailCompound && (
            <CompoundDetail name={detailCompound} onClose={() => setDetailCompound(null)} overlaps={allOverlaps} />
          )}

          {/* Top pairs grid */}
          <InstrumentPanel label="TOP PAIRS · BY OVERLAP COUNT" className="p-4">
            <div className="grid grid-cols-2 gap-2 mt-2">
              {pairSummary.slice(0, 8).map((pair) => {
                const isSelected = selectedPair?.bi === pair.materialAName && selectedPair?.mg === pair.materialBName;
                return (
                  <button
                    key={`${pair.materialAName}||${pair.materialBName}`}
                    onClick={() => handleSelectPair(pair.materialAName, pair.materialBName)}
                    className="flex items-center justify-between p-2.5 rounded-sm text-left transition-all duration-150"
                    style={{
                      background: isSelected ? "oklch(0.75 0.22 25 / 0.08)" : "oklch(1 0 0 / 0.02)",
                      border: isSelected
                        ? "1px solid oklch(0.75 0.22 25 / 0.45)"
                        : "1px solid oklch(1 0 0 / 0.07)",
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0 font-mono text-[11px]">
                      <span style={{ color: "oklch(0.80 0.12 55)" }}>{pair.materialAName}</span>
                      <span style={{ color: "oklch(0.30 0.01 250)" }}>↔</span>
                      <span style={{ color: "oklch(0.78 0.14 145)" }}>{pair.materialBName}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 ml-3">
                      {pair.overlaps.map((ov) => (
                        <span
                          key={ov.shiftACm1}
                          className="font-mono text-[10px] px-1 rounded-sm"
                          style={{
                            color: getFreqColor((ov.shiftACm1 + ov.shiftBCm1) / 2),
                            background: `${getFreqColor((ov.shiftACm1 + ov.shiftBCm1) / 2)}18`,
                          }}
                        >
                          {ov.shiftACm1}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </InstrumentPanel>

          {/* Methodology */}
          <InstrumentPanel label="METHODOLOGY · SOURCES" className="p-4">
            <p className="text-[11px] leading-relaxed mt-2" style={{ color: "oklch(0.45 0.01 250)" }}>
              Raman mode frequencies were compiled from peer-reviewed literature (2008–2025). The active comparison uses a configurable ±{toleranceCm1} cm⁻¹ tolerance; the Bi × Mg preset defaults to ±{TOLERANCE} cm⁻¹. Key references: Raman spectroscopy of BiVO₄ (Edinburgh Instruments, 2025); BiFeO₃ multiferroic Raman modes (Yuan et al., IOP, 2019); Bi₂S₃ quantum dots (ACS J. Phys. Chem., 2014); Bi₂Te₃ nanoplatelets (Nanoscale Advances, 2023); MgCO₃ magnesite (HPSTAR, 2019); Mg₂SiO₄ forsterite (Am. Mineral., 1991); MgAl₂O₄ spinel (Semantic Scholar, 2008); MgTiO₃ ilmenite (J. Appl. Phys., 2008); MgO nanoparticles (RSC Advances, 2023).
            </p>
          </InstrumentPanel>
        </main>
      </div>
    </div>
  );
}
