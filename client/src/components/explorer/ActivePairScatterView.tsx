import { useId, useMemo, useState } from "react";
import {
  summarizePairwiseMatches,
  type MaterialPair,
  type MaterialPhase,
  type PairwiseMatchSummary,
  type PairwiseModeMatch,
  type RamanMode,
} from "@/lib/comparisonEngine";

const CM1_TO_THZ = 0.0299792458;

export interface ActivePairScatterPoint {
  readonly id: string;
  readonly match: PairwiseModeMatch;
  readonly modeX: RamanMode;
  readonly modeY: RamanMode;
  readonly xCm1: number;
  readonly yCm1: number;
  readonly xThz: number;
  readonly yThz: number;
  /** Signed in the displayed x-minus-y orientation. */
  readonly deltaCm1: number;
  readonly centerCm1: number;
}

export interface ActivePairScatterModel {
  readonly points: readonly ActivePairScatterPoint[];
  readonly ticksCm1: readonly number[];
  readonly topPairs: readonly PairwiseMatchSummary[];
}

function pairMatches(
  pair: MaterialPair,
  leftMaterialId: string,
  rightMaterialId: string,
): boolean {
  return (
    (pair[0] === leftMaterialId && pair[1] === rightMaterialId) ||
    (pair[0] === rightMaterialId && pair[1] === leftMaterialId)
  );
}

function orientMatch(
  match: PairwiseModeMatch,
  pair: MaterialPair,
): { modeX: RamanMode; modeY: RamanMode } | undefined {
  if (match.materialAId === pair[0] && match.materialBId === pair[1]) {
    return { modeX: match.modeA, modeY: match.modeB };
  }
  if (match.materialAId === pair[1] && match.materialBId === pair[0]) {
    return { modeX: match.modeB, modeY: match.modeA };
  }
  return undefined;
}

function orientPairSummaries(
  matches: readonly PairwiseModeMatch[],
): PairwiseMatchSummary[] {
  const firstOrientationByPair = new Map<string, MaterialPair>();
  const consistentlyOriented = matches.map((match) => {
    const key = [match.materialAId, match.materialBId].sort().join("\u0000");
    const firstOrientation = firstOrientationByPair.get(key);
    if (!firstOrientation) {
      firstOrientationByPair.set(key, [match.materialAId, match.materialBId]);
      return match;
    }
    if (
      match.materialAId === firstOrientation[0] &&
      match.materialBId === firstOrientation[1]
    ) {
      return match;
    }
    return {
      ...match,
      materialAId: match.materialBId,
      materialBId: match.materialAId,
      modeA: match.modeB,
      modeB: match.modeA,
      deltaCm1: -match.deltaCm1,
    };
  });
  return summarizePairwiseMatches(consistentlyOriented);
}

/** Established low-to-high Raman-shift color scale used by the original tool. */
export function colorForRamanShift(shiftCm1: number): string {
  if (shiftCm1 < 150) return "#a78bfa";
  if (shiftCm1 < 300) return "#38bdf8";
  if (shiftCm1 < 500) return "#34d399";
  if (shiftCm1 < 700) return "#fbbf24";
  if (shiftCm1 < 900) return "#f97316";
  return "#ef4444";
}

export function buildFrequencyTicks(
  range: readonly [number, number],
  targetIntervals = 6,
): number[] {
  const minimum = Math.min(range[0], range[1]);
  const maximum = Math.max(range[0], range[1]);
  const span = maximum - minimum;
  if (!Number.isFinite(span) || span <= 0) return [minimum];

  const rawStep = span / Math.max(1, targetIntervals);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalizedStep = rawStep / magnitude;
  const stepMultiplier =
    normalizedStep <= 1
      ? 1
      : normalizedStep <= 2
        ? 2
        : normalizedStep <= 5
          ? 5
          : 10;
  const step = stepMultiplier * magnitude;
  const first = Math.ceil(minimum / step) * step;
  const ticks: number[] = [];

  for (let value = first; value <= maximum + step * 1e-8; value += step) {
    ticks.push(Number(value.toPrecision(12)));
  }
  return ticks.length ? ticks : [minimum, maximum];
}

export function buildActivePairScatterModel(
  activePair: MaterialPair | undefined,
  matches: readonly PairwiseModeMatch[],
  frequencyRangeCm1: readonly [number, number],
): ActivePairScatterModel {
  const [rangeStart, rangeEnd] = frequencyRangeCm1;
  const minimum = Math.min(rangeStart, rangeEnd);
  const maximum = Math.max(rangeStart, rangeEnd);
  const matchesInRange = matches.filter(
    (match) =>
      match.modeA.shiftCm1 >= minimum &&
      match.modeA.shiftCm1 <= maximum &&
      match.modeB.shiftCm1 >= minimum &&
      match.modeB.shiftCm1 <= maximum,
  );
  const points = activePair
    ? matchesInRange.flatMap((match) => {
        const oriented = orientMatch(match, activePair);
        if (!oriented) return [];
        const { modeX, modeY } = oriented;
        return [
          {
            id: match.id,
            match,
            modeX,
            modeY,
            xCm1: modeX.shiftCm1,
            yCm1: modeY.shiftCm1,
            xThz: modeX.shiftCm1 * CM1_TO_THZ,
            yThz: modeY.shiftCm1 * CM1_TO_THZ,
            deltaCm1: modeX.shiftCm1 - modeY.shiftCm1,
            centerCm1: (modeX.shiftCm1 + modeY.shiftCm1) / 2,
          },
        ];
      })
    : [];

  return {
    points,
    ticksCm1: buildFrequencyTicks([minimum, maximum]),
    topPairs: orientPairSummaries(matchesInRange).slice(0, 8),
  };
}

function materialLabel(
  materialById: ReadonlyMap<string, MaterialPhase>,
  materialId: string,
): string {
  const material = materialById.get(materialId);
  return material ? `${material.name} (${material.formula})` : materialId;
}

function formulaLabel(
  materialById: ReadonlyMap<string, MaterialPhase>,
  materialId: string,
): string {
  return materialById.get(materialId)?.formula ?? materialId;
}

function modeDetail(mode: RamanMode): string {
  const details = [mode.symmetry, mode.assignment].filter(Boolean);
  return details.length ? details.join(" · ") : "assignment not curated";
}

function tooltipLabel(
  point: ActivePairScatterPoint,
  xLabel: string,
  yLabel: string,
): string {
  return `${xLabel}: ${point.xCm1} cm⁻¹ (${point.xThz.toFixed(3)} THz), ${modeDetail(point.modeX)}; ${yLabel}: ${point.yCm1} cm⁻¹ (${point.yThz.toFixed(3)} THz), ${modeDetail(point.modeY)}; x minus y ${point.deltaCm1} cm⁻¹; absolute shift difference ${point.match.absoluteDeltaCm1} cm⁻¹`;
}

function shortText(value: string, maximumLength: number): string {
  return value.length <= maximumLength
    ? value
    : `${value.slice(0, maximumLength - 1)}…`;
}

function MatchTooltip({
  point,
  x,
  y,
  xLabel,
  yLabel,
}: {
  point: ActivePairScatterPoint;
  x: number;
  y: number;
  xLabel: string;
  yLabel: string;
}) {
  return (
    <g role="tooltip" pointerEvents="none">
      <rect
        x={x}
        y={y}
        width="410"
        height="126"
        rx="5"
        fill="#111827"
        stroke="rgba(251,146,60,.7)"
        filter="drop-shadow(0 8px 14px rgba(0,0,0,.55))"
      />
      <text x={x + 14} y={y + 23} fill="#fb923c" fontSize="12" fontWeight="600">
        {shortText(`${xLabel} ↔ ${yLabel}`, 58)}
      </text>
      <text x={x + 14} y={y + 48} fill="#fbbf24" fontSize="11">
        X · {point.xCm1} cm⁻¹ · {point.xThz.toFixed(3)} THz ·{" "}
        {shortText(modeDetail(point.modeX), 41)}
      </text>
      <text x={x + 14} y={y + 70} fill="#34d399" fontSize="11">
        Y · {point.yCm1} cm⁻¹ · {point.yThz.toFixed(3)} THz ·{" "}
        {shortText(modeDetail(point.modeY), 41)}
      </text>
      <text x={x + 14} y={y + 94} fill="#94a3b8" fontSize="11">
        Δν = {point.deltaCm1 > 0 ? "+" : ""}
        {point.deltaCm1} cm⁻¹ · |Δν| = {point.match.absoluteDeltaCm1} cm⁻¹
      </text>
      <text x={x + 14} y={y + 114} fill="#64748b" fontSize="10">
        {shortText(
          `Evidence · ${point.modeX.evidenceType}/${point.modeX.sourceId ?? "source gap"} · ${point.modeY.evidenceType}/${point.modeY.sourceId ?? "source gap"}`,
          72,
        )}
      </text>
    </g>
  );
}

function PairContextCard({
  summary,
  materialById,
  activePair,
  onActivePair,
}: {
  summary: PairwiseMatchSummary;
  materialById: ReadonlyMap<string, MaterialPhase>;
  activePair: MaterialPair;
  onActivePair?: (pair: MaterialPair) => void;
}) {
  const pair: MaterialPair = [summary.materialAId, summary.materialBId];
  const active = pairMatches(
    activePair,
    summary.materialAId,
    summary.materialBId,
  );
  const content = (
    <>
      <div className="min-w-0 font-mono text-[11px]">
        <span className="text-amber-300">
          {formulaLabel(materialById, summary.materialAId)}
        </span>
        <span className="mx-1.5 text-slate-700">↔</span>
        <span className="text-emerald-300">
          {formulaLabel(materialById, summary.materialBId)}
        </span>
        <span className="ml-2 text-[9px] text-slate-500">
          {summary.matchCount} match{summary.matchCount === 1 ? "" : "es"}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {summary.matches.slice(0, 6).map((match) => (
          <span
            key={match.id}
            className="rounded-sm px-1.5 py-0.5 font-mono text-[9px]"
            style={{
              color: colorForRamanShift(match.centerShiftCm1),
              background: `${colorForRamanShift(match.centerShiftCm1)}18`,
            }}
          >
            {Math.round(match.centerShiftCm1)}
          </span>
        ))}
        {summary.matchCount > 6 && (
          <span className="px-1 py-0.5 font-mono text-[9px] text-slate-600">
            +{summary.matchCount - 6}
          </span>
        )}
      </div>
    </>
  );
  const classes = `rounded-sm border p-2.5 text-left ${
    active
      ? "border-orange-300/45 bg-orange-300/[0.07]"
      : "border-white/[0.07] bg-white/[0.015]"
  }`;

  return onActivePair ? (
    <button
      type="button"
      className={`${classes} transition-colors hover:border-cyan-300/35 hover:bg-cyan-300/[0.035]`}
      onClick={() => onActivePair(pair)}
      aria-pressed={active}
      aria-label={`Plot ${materialLabel(materialById, summary.materialAId)} and ${materialLabel(materialById, summary.materialBId)}, ${summary.matchCount} matches`}
    >
      {content}
    </button>
  ) : (
    <div className={classes} aria-current={active ? "true" : undefined}>
      {content}
    </div>
  );
}

export function ActivePairScatterView({
  activePair,
  matches,
  materialById,
  colorById,
  frequencyRangeCm1,
  onActivePair,
}: {
  activePair?: MaterialPair;
  matches: readonly PairwiseModeMatch[];
  materialById: ReadonlyMap<string, MaterialPhase>;
  colorById: ReadonlyMap<string, string>;
  frequencyRangeCm1: readonly [number, number];
  onActivePair?: (pair: MaterialPair) => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const [focusedPointId, setFocusedPointId] = useState<string>();
  const model = useMemo(
    () => buildActivePairScatterModel(activePair, matches, frequencyRangeCm1),
    [activePair, frequencyRangeCm1, matches],
  );

  if (!activePair) {
    return (
      <div
        className="flex min-h-64 items-center justify-center rounded-md border border-dashed border-white/15 bg-black/10 px-6 text-center"
        role="status"
      >
        <div className="max-w-lg">
          <div className="font-mono text-sm text-cyan-200">
            No valid active pair
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Select exactly two materials, choose a matrix cell, or use the pair
            selector. Other selected materials remain in the comparison set.
          </p>
        </div>
      </div>
    );
  }

  const [minimum, maximum] = [
    Math.min(frequencyRangeCm1[0], frequencyRangeCm1[1]),
    Math.max(frequencyRangeCm1[0], frequencyRangeCm1[1]),
  ];
  const width = 1280;
  const height = 500;
  const margin = { top: 38, right: 112, bottom: 78, left: 102 };
  const graphWidth = width - margin.left - margin.right;
  const graphHeight = height - margin.top - margin.bottom;
  const xAt = (value: number) =>
    margin.left +
    ((value - minimum) / Math.max(1, maximum - minimum)) * graphWidth;
  const yAt = (value: number) =>
    height -
    margin.bottom -
    ((value - minimum) / Math.max(1, maximum - minimum)) * graphHeight;
  const xLabel = materialLabel(materialById, activePair[0]);
  const yLabel = materialLabel(materialById, activePair[1]);
  const xColor = colorById.get(activePair[0]) ?? "#fbbf24";
  const yColor = colorById.get(activePair[1]) ?? "#34d399";
  const focusedPoint = model.points.find(
    (point) => point.id === focusedPointId,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-sm border border-white/[0.07] bg-black/10 px-4 py-3">
        <div>
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-300">
            Active-pair frequency correlation
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: xColor }}
            />
            <span className="text-slate-200">{xLabel}</span>
            <span className="font-mono text-slate-700">↔</span>
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: yColor }}
            />
            <span className="text-slate-200">{yLabel}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px]">
          <span className="text-orange-300">
            {model.points.length} visible match
            {model.points.length === 1 ? "" : "es"}
          </span>
          <span className="text-slate-500">
            {minimum}–{maximum} cm⁻¹
          </span>
          <span className="text-slate-500">
            {(minimum * CM1_TO_THZ).toFixed(1)}–
            {(maximum * CM1_TO_THZ).toFixed(1)} THz
          </span>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border border-white/10 bg-[#080d13] px-2 py-3">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="block min-w-[58rem] w-full"
          role="img"
          aria-labelledby={`${titleId} ${descriptionId}`}
        >
          <title id={titleId}>Active-pair Raman-shift correlation</title>
          <desc id={descriptionId}>
            {model.points.length} complete matches between {xLabel} and {yLabel}
            . Point color encodes mean Raman shift. Both axes give reciprocal
            centimeters and terahertz. The dashed diagonal marks equal shifts.
          </desc>

          {model.ticksCm1.map((tick) => {
            const x = xAt(tick);
            const y = yAt(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={margin.top}
                  x2={x}
                  y2={height - margin.bottom}
                  stroke="rgba(255,255,255,.055)"
                  strokeDasharray="2 5"
                />
                <line
                  x1={margin.left}
                  y1={y}
                  x2={width - margin.right}
                  y2={y}
                  stroke="rgba(255,255,255,.055)"
                  strokeDasharray="2 5"
                />
                <text
                  x={x}
                  y={height - margin.bottom + 21}
                  textAnchor="middle"
                  fill="#64748b"
                  fontFamily="monospace"
                  fontSize="10"
                >
                  <tspan x={x}>{tick.toLocaleString()} cm⁻¹</tspan>
                  <tspan x={x} dy="14" fill="#0891b2">
                    {(tick * CM1_TO_THZ).toFixed(1)} THz
                  </tspan>
                </text>
                <text
                  x={margin.left - 11}
                  y={y - 3}
                  textAnchor="end"
                  fill="#22c55e"
                  fontFamily="monospace"
                  fontSize="10"
                >
                  <tspan x={margin.left - 11}>{tick.toLocaleString()}</tspan>
                  <tspan x={margin.left - 11} dy="13" fill="#64748b">
                    {(tick * CM1_TO_THZ).toFixed(1)} THz
                  </tspan>
                </text>
                <text
                  x={width - margin.right + 11}
                  y={y - 3}
                  textAnchor="start"
                  fill="#06b6d4"
                  fontFamily="monospace"
                  fontSize="10"
                >
                  <tspan x={width - margin.right + 11}>
                    {(tick * CM1_TO_THZ).toFixed(1)} THz
                  </tspan>
                  <tspan x={width - margin.right + 11} dy="13" fill="#64748b">
                    {tick.toLocaleString()} cm⁻¹
                  </tspan>
                </text>
              </g>
            );
          })}

          <line
            x1={margin.left}
            y1={height - margin.bottom}
            x2={width - margin.right}
            y2={height - margin.bottom}
            stroke="#475569"
          />
          <line
            x1={margin.left}
            y1={margin.top}
            x2={margin.left}
            y2={height - margin.bottom}
            stroke="#475569"
          />
          <line
            x1={width - margin.right}
            y1={margin.top}
            x2={width - margin.right}
            y2={height - margin.bottom}
            stroke="rgba(6,182,212,.35)"
          />
          <line
            x1={xAt(minimum)}
            y1={yAt(minimum)}
            x2={xAt(maximum)}
            y2={yAt(maximum)}
            stroke="#fb7185"
            strokeOpacity=".42"
            strokeDasharray="6 6"
          />
          <text
            x={xAt(maximum) - 8}
            y={yAt(maximum) + 15}
            textAnchor="end"
            fill="#fb7185"
            fillOpacity=".62"
            fontFamily="monospace"
            fontSize="9"
          >
            equal shift · x = y
          </text>

          {model.points.map((point) => {
            const label = tooltipLabel(point, xLabel, yLabel);
            return (
              <circle
                key={point.id}
                cx={xAt(point.xCm1)}
                cy={yAt(point.yCm1)}
                r={focusedPointId === point.id ? 7.5 : 5.5}
                fill={colorForRamanShift(point.centerCm1)}
                stroke={focusedPointId === point.id ? "#f8fafc" : "#0f172a"}
                strokeWidth={focusedPointId === point.id ? 2.5 : 1.5}
                opacity=".94"
                tabIndex={0}
                aria-label={label}
                onMouseEnter={() => setFocusedPointId(point.id)}
                onMouseLeave={() => setFocusedPointId(undefined)}
                onFocus={() => setFocusedPointId(point.id)}
                onBlur={() => setFocusedPointId(undefined)}
              >
                <title>{label}</title>
              </circle>
            );
          })}

          {focusedPoint && (
            <MatchTooltip
              point={focusedPoint}
              x={Math.min(
                xAt(focusedPoint.xCm1) + 14,
                width - margin.right - 410,
              )}
              y={Math.max(
                margin.top + 5,
                Math.min(
                  yAt(focusedPoint.yCm1) - 138,
                  height - margin.bottom - 131,
                ),
              )}
              xLabel={xLabel}
              yLabel={yLabel}
            />
          )}

          <text
            x={margin.left + graphWidth / 2}
            y={height - 13}
            textAnchor="middle"
            fill="#94a3b8"
            fontFamily="monospace"
            fontSize="11"
          >
            {formulaLabel(materialById, activePair[0])} frequency · cm⁻¹ / THz
          </text>
          <text
            x="18"
            y={margin.top + graphHeight / 2}
            textAnchor="middle"
            fill="#22c55e"
            fontFamily="monospace"
            fontSize="11"
            transform={`rotate(-90 18 ${margin.top + graphHeight / 2})`}
          >
            {formulaLabel(materialById, activePair[1])} frequency · cm⁻¹ / THz
          </text>
          <text
            x={width - 18}
            y={margin.top + graphHeight / 2}
            textAnchor="middle"
            fill="#06b6d4"
            fontFamily="monospace"
            fontSize="10"
            transform={`rotate(90 ${width - 18} ${margin.top + graphHeight / 2})`}
          >
            terahertz axis · reciprocal-centimeter context
          </text>
        </svg>

        <div className="mx-auto mb-1 flex max-w-2xl items-center gap-3 px-4 font-mono text-[9px] text-slate-500">
          <span>low shift</span>
          <div
            className="h-1.5 flex-1 rounded-full"
            style={{
              background:
                "linear-gradient(90deg,#a78bfa 0%,#38bdf8 22%,#34d399 42%,#fbbf24 62%,#f97316 80%,#ef4444 100%)",
            }}
            aria-hidden="true"
          />
          <span>high shift</span>
          <span className="ml-2 text-slate-600">
            point color · mean pair frequency
          </span>
        </div>
      </div>

      {model.points.length === 0 && (
        <div
          className="rounded-sm border border-dashed border-white/10 bg-black/10 px-4 py-3 text-center text-xs text-slate-500"
          role="status"
        >
          This active pair has no matches inside the current frequency range and
          tolerance.
        </div>
      )}

      {model.topPairs.length > 0 && (
        <section aria-label="Top material pairs by match count">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-300/75">
              Top pairs · current range and tolerance
            </div>
            <div className="font-mono text-[9px] text-slate-600">
              chips show mean matched frequency · cm⁻¹
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
            {model.topPairs.map((summary) => (
              <PairContextCard
                key={`${summary.materialAId}:${summary.materialBId}`}
                summary={summary}
                materialById={materialById}
                activePair={activePair}
                onActivePair={onActivePair}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
