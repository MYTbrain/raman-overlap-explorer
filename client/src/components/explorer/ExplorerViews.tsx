import { useMemo, useState } from "react";
import type {
  ElectrodynamicAnnotationReference,
  MaterialPair,
  MaterialPhase,
  PairwiseModeMatch,
  RamanMode,
  SharedBand,
} from "@/lib/comparisonEngine";

export { ActivePairScatterView as ScatterView } from "./ActivePairScatterView";

const CM1_TO_THZ = 0.0299792458;

export type TableMode = "pairwise" | "shared";

interface SharedViewProps {
  materials: readonly MaterialPhase[];
  materialById: ReadonlyMap<string, MaterialPhase>;
  colorById: ReadonlyMap<string, string>;
  frequencyRangeCm1: readonly [number, number];
}

function labelFor(
  materialById: ReadonlyMap<string, MaterialPhase>,
  materialId: string,
): string {
  const material = materialById.get(materialId);
  return material ? `${material.name} (${material.formula})` : materialId;
}

function pairKey(left: string, right: string): string {
  return left < right ? `${left}\u0000${right}` : `${right}\u0000${left}`;
}

function pairIsActive(
  pair: MaterialPair | undefined,
  left: string,
  right: string,
) {
  return Boolean(
    pair &&
      ((pair[0] === left && pair[1] === right) ||
        (pair[0] === right && pair[1] === left)),
  );
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div
      className="flex min-h-64 items-center justify-center rounded-md border border-dashed border-white/15 bg-black/10 px-6 text-center"
      role="status"
    >
      <div className="max-w-lg">
        <div className="font-mono text-sm text-cyan-200">{title}</div>
        <p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p>
      </div>
    </div>
  );
}

function percentAt(shiftCm1: number, range: readonly [number, number]): number {
  const width = Math.max(1, range[1] - range[0]);
  return Math.max(0, Math.min(100, ((shiftCm1 - range[0]) / width) * 100));
}

function MaterialAnnotationSummary({
  materialIds,
  annotationReferences,
  materialById,
  propertyLabelByRecordId,
}: {
  materialIds: readonly string[];
  annotationReferences: readonly ElectrodynamicAnnotationReference[];
  materialById: ReadonlyMap<string, MaterialPhase>;
  propertyLabelByRecordId: ReadonlyMap<string, string>;
}) {
  const uniqueMaterialIds = Array.from(new Set(materialIds));
  const referenceByMaterialId = new Map(
    annotationReferences.map((reference) => [reference.materialId, reference]),
  );

  return (
    <div className="space-y-1.5">
      {uniqueMaterialIds.map((materialId) => {
        const annotations = (
          referenceByMaterialId.get(materialId)?.propertyRecordIds ?? []
        ).flatMap((propertyRecordId) => {
          const label = propertyLabelByRecordId.get(propertyRecordId);
          return label ? [label] : [];
        });
        const materialLabel = labelFor(materialById, materialId);

        if (!annotations.length) {
          return (
            <div key={materialId}>
              <span className="text-slate-300">{materialLabel}:</span> No
              structured annotation
            </div>
          );
        }

        return (
          <details
            key={materialId}
            className="rounded border border-white/[0.07] bg-black/10 px-2 py-1"
          >
            <summary className="cursor-pointer text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-300">
              <span className="text-slate-300">{materialLabel}</span> ·{" "}
              {annotations.length} structured{" "}
              {annotations.length === 1 ? "annotation" : "annotations"}
            </summary>
            <ul className="mt-1 space-y-1 border-t border-white/[0.06] pt-1 text-slate-500">
              {annotations.map((annotation, index) => (
                <li key={`${materialId}:${index}:${annotation}`}>
                  {annotation}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}

export function SpectralView({
  materials,
  materialById,
  colorById,
  frequencyRangeCm1,
  modes,
  matches,
  sharedBands,
}: SharedViewProps & {
  modes: readonly RamanMode[];
  matches: readonly PairwiseModeMatch[];
  sharedBands: readonly SharedBand[];
}) {
  const [selectedBandId, setSelectedBandId] = useState<string>();
  const visibleModes = useMemo(
    () =>
      modes.filter(
        (mode) =>
          mode.shiftCm1 >= frequencyRangeCm1[0] &&
          mode.shiftCm1 <= frequencyRangeCm1[1],
      ),
    [frequencyRangeCm1, modes],
  );
  const modesByMaterial = useMemo(() => {
    const index = new Map<string, RamanMode[]>();
    for (const mode of visibleModes) {
      const values = index.get(mode.materialId) ?? [];
      values.push(mode);
      index.set(mode.materialId, values);
    }
    return index;
  }, [visibleModes]);
  const pairwiseModeIds = useMemo(
    () =>
      new Set(
        matches.flatMap((match) => [
          `${match.modeA.materialId}:${match.modeA.id}`,
          `${match.modeB.materialId}:${match.modeB.id}`,
        ]),
      ),
    [matches],
  );
  const strongModeIds = useMemo(
    () =>
      new Set(
        sharedBands
          .filter((band) => band.participantCount >= 3)
          .flatMap((band) =>
            band.representatives.map(
              ({ materialId, mode }) => `${materialId}:${mode.id}`,
            ),
          ),
      ),
    [sharedBands],
  );
  const selectedBand = sharedBands.find(({ id }) => id === selectedBandId);

  if (materials.length === 0) {
    return (
      <EmptyState
        title="No material phases selected"
        detail="Choose a preset or add material phases to draw the spectral ruler. No unrelated spectra are shown."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono uppercase tracking-wider text-slate-500">
        <span>
          {frequencyRangeCm1[0]}–{frequencyRangeCm1[1]} cm⁻¹ · one row per
          material phase
        </span>
        <span className="flex flex-wrap gap-3 normal-case tracking-normal">
          <span>│ Raman mode</span>
          <span className="text-orange-300">◆ pairwise match</span>
          <span className="text-cyan-300">✦ shared by ≥3</span>
        </span>
      </div>

      <div className="overflow-x-auto rounded-sm border border-white/10 bg-[#050a0e]">
        <div className="relative min-w-[48rem]">
          <div className="pointer-events-none absolute inset-0 grid grid-cols-[11rem_minmax(0,1fr)]">
            <div />
            <div className="relative mx-4">
              {Array.from({ length: 11 }, (_, index) => (
                <div
                  key={index}
                  className="absolute inset-y-0 border-l border-white/[0.045]"
                  style={{ left: `${index * 10}%` }}
                />
              ))}
            </div>
          </div>

          <div className="relative z-[1] grid grid-cols-[11rem_minmax(0,1fr)] border-b border-white/[0.08] bg-[#070c10]">
            <div className="flex items-center border-r border-white/[0.06] px-3 font-mono text-[9px] uppercase tracking-[0.18em] text-slate-600">
              Frequency ruler
            </div>
            <div className="px-4 py-2">
              <div
                className="h-3 rounded-sm border border-white/[0.06] opacity-70"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(99,102,241,.28), rgba(34,211,238,.25) 28%, rgba(52,211,153,.23) 52%, rgba(251,191,36,.22) 72%, rgba(248,113,113,.22))",
                }}
              />
              <div className="mt-1 flex justify-between font-mono text-[8px] text-slate-600">
                {Array.from({ length: 11 }, (_, index) => {
                  const shift =
                    frequencyRangeCm1[0] +
                    ((frequencyRangeCm1[1] - frequencyRangeCm1[0]) * index) /
                      10;
                  return (
                    <span key={index} className="text-center">
                      <span className="block">{Math.round(shift)}</span>
                      <span className="block text-cyan-500/60">
                        {(shift * CM1_TO_THZ).toFixed(1)}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {materials.map((material, materialIndex) => {
            const materialModes = modesByMaterial.get(material.id) ?? [];
            const color = colorById.get(material.id) ?? "#67e8f9";
            const groupLabel = material.collectionIds.includes("bismuth")
              ? "Bismuth compounds"
              : material.collectionIds.includes("magnesium")
                ? "Magnesium compounds"
                : materialIndex === 0
                  ? "Selected material phases"
                  : undefined;
            const previousMaterial = materials[materialIndex - 1];
            const previousGroupLabel = previousMaterial?.collectionIds.includes(
              "bismuth",
            )
              ? "Bismuth compounds"
              : previousMaterial?.collectionIds.includes("magnesium")
                ? "Magnesium compounds"
                : undefined;
            const showGroupHeader =
              groupLabel !== undefined && groupLabel !== previousGroupLabel;
            return (
              <div key={material.id} className="relative z-[1]">
                {showGroupHeader && (
                  <div
                    className="border-b border-white/[0.06] px-4 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em]"
                    style={{
                      color:
                        groupLabel === "Bismuth compounds"
                          ? "#fb923c"
                          : groupLabel === "Magnesium compounds"
                            ? "#34d399"
                            : "#22d3ee",
                      background:
                        groupLabel === "Bismuth compounds"
                          ? "rgba(251,146,60,.055)"
                          : groupLabel === "Magnesium compounds"
                            ? "rgba(52,211,153,.055)"
                            : "rgba(34,211,238,.04)",
                    }}
                  >
                    {groupLabel}
                  </div>
                )}
                <div className="grid min-h-[30px] grid-cols-[11rem_minmax(0,1fr)] border-b border-white/[0.06] last:border-b-0">
                  <div className="flex min-w-0 items-center gap-2 border-r border-white/[0.06] px-3">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-mono text-[10px] text-slate-200">
                        {material.name}
                      </div>
                      <div className="truncate font-mono text-[8px] text-slate-600">
                        {material.formula}
                      </div>
                    </div>
                  </div>
                  <div className="relative mx-4 my-px min-h-7">
                    <div className="absolute inset-x-0 top-1/2 border-t border-white/15" />
                    {materialModes.map((mode) => {
                      const key = `${material.id}:${mode.id}`;
                      const isPairwise = pairwiseModeIds.has(key);
                      const isStrong = strongModeIds.has(key);
                      const modeDetail = [
                        `${labelFor(materialById, material.id)} Raman mode`,
                        `${mode.shiftCm1} inverse centimeters`,
                        `${(mode.shiftCm1 * CM1_TO_THZ).toFixed(2)} terahertz`,
                        mode.symmetry ? `symmetry ${mode.symmetry}` : undefined,
                        mode.assignment
                          ? `assignment ${mode.assignment}`
                          : undefined,
                        `${mode.evidenceType} evidence`,
                        mode.sourceId
                          ? `source ${mode.sourceId}`
                          : "source gap",
                      ]
                        .filter(Boolean)
                        .join("; ");
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          aria-label={modeDetail}
                          title={modeDetail}
                          className="group absolute top-1/2 z-10 flex h-8 w-5 -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center justify-center rounded-sm bg-transparent focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                          style={{
                            left: `${percentAt(mode.shiftCm1, frequencyRangeCm1)}%`,
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-px ${isStrong ? "h-7" : isPairwise ? "h-6" : "h-4"}`}
                            style={{
                              backgroundColor: isStrong
                                ? "#fbbf24"
                                : isPairwise
                                  ? "#fb923c"
                                  : color,
                              boxShadow: isStrong
                                ? "0 0 10px #fbbf24, 0 0 3px #ffffff"
                                : isPairwise
                                  ? "0 0 7px #fb923c"
                                  : undefined,
                            }}
                          />
                          <span className="pointer-events-none absolute left-1/2 top-full z-40 mt-1 hidden -translate-x-1/2 whitespace-nowrap rounded border border-white/15 bg-slate-950 px-2 py-1 font-mono text-[10px] text-slate-200 shadow-xl group-hover:block group-focus:block">
                            {mode.shiftCm1} cm⁻¹ ·{" "}
                            {(mode.shiftCm1 * CM1_TO_THZ).toFixed(2)} THz
                            {mode.symmetry ? ` · ${mode.symmetry}` : ""}
                            {mode.assignment ? ` · ${mode.assignment}` : ""}
                          </span>
                        </button>
                      );
                    })}
                    {sharedBands.map((band) => {
                      if (band.participantCount < 3) return null;
                      if (!band.participatingMaterialIds.includes(material.id))
                        return null;
                      if (
                        band.centerShiftCm1 < frequencyRangeCm1[0] ||
                        band.centerShiftCm1 > frequencyRangeCm1[1]
                      ) {
                        return null;
                      }
                      return (
                        <button
                          key={`${band.id}:${material.id}`}
                          type="button"
                          aria-label={`Shared band at ${band.centerShiftCm1.toFixed(1)} inverse centimeters; ${band.participantCount} participating materials`}
                          className="absolute top-1/2 z-20 grid h-8 w-4 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-sm bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
                          style={{
                            left: `${percentAt(band.centerShiftCm1, frequencyRangeCm1)}%`,
                          }}
                          title={band.participatingMaterialIds
                            .map((id) => labelFor(materialById, id))
                            .join(" · ")}
                          onClick={() => setSelectedBandId(band.id)}
                        >
                          <span
                            aria-hidden="true"
                            className="absolute top-0.5 h-1.5 w-1.5 rotate-45 border border-cyan-200/70 bg-[#071116] shadow-[0_0_4px_rgba(34,211,238,.65)]"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
          <div className="relative z-[1] grid grid-cols-[11rem_minmax(0,1fr)] border-t border-white/10 bg-[#070c10]">
            <div className="px-3 py-2 font-mono text-[9px] uppercase tracking-wider text-slate-600">
              Raman shift
            </div>
            <div className="flex justify-between px-4 py-2 font-mono text-[9px] text-slate-500">
              {Array.from({ length: 6 }, (_, index) => {
                const value =
                  frequencyRangeCm1[0] +
                  ((frequencyRangeCm1[1] - frequencyRangeCm1[0]) * index) / 5;
                return <span key={index}>{Math.round(value)}</span>;
              })}
            </div>
          </div>
        </div>
      </div>

      {selectedBand && (
        <div className="rounded-md border border-cyan-300/25 bg-cyan-300/[0.045] px-4 py-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-cyan-200">
              Shared band {selectedBand.centerShiftCm1.toFixed(1)} cm⁻¹ ·{" "}
              {selectedBand.participantCount}/
              {selectedBand.totalSelectedMaterialCount}
            </span>
            <button
              type="button"
              className="rounded px-2 py-1 font-mono text-[10px] text-slate-400 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-cyan-300"
              onClick={() => setSelectedBandId(undefined)}
            >
              Close details
            </button>
          </div>
          <p className="mt-2 text-slate-400">
            {selectedBand.representatives
              .map(
                ({ materialId, mode }) =>
                  `${labelFor(materialById, materialId)}: ${mode.shiftCm1} cm⁻¹${mode.symmetry ? ` (${mode.symmetry})` : ""}`,
              )
              .join(" · ")}
          </p>
        </div>
      )}
    </div>
  );
}

export function OverlapMatrix({
  rowMaterialIds,
  columnMaterialIds,
  symmetric,
  matches,
  materialById,
  colorById,
  activePair,
  onActivePair,
}: {
  rowMaterialIds: readonly string[];
  columnMaterialIds: readonly string[];
  symmetric: boolean;
  matches: readonly PairwiseModeMatch[];
  materialById: ReadonlyMap<string, MaterialPhase>;
  colorById: ReadonlyMap<string, string>;
  activePair?: MaterialPair;
  onActivePair: (pair: MaterialPair) => void;
}) {
  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const match of matches) {
      const key = pairKey(match.materialAId, match.materialBId);
      result.set(key, (result.get(key) ?? 0) + 1);
    }
    return result;
  }, [matches]);

  if (!rowMaterialIds.length || !columnMaterialIds.length) {
    return (
      <EmptyState
        title="Matrix unavailable"
        detail="Select at least two material phases to calculate pairwise overlap cells."
      />
    );
  }

  return (
    <div
      className="max-h-[34rem] overflow-auto rounded-md border border-white/10"
      tabIndex={0}
      aria-label="Scrollable overlap matrix"
    >
      <table className="min-w-max border-separate border-spacing-0 text-[10px]">
        <caption className="sr-only">
          {symmetric
            ? "Symmetric material-by-material overlap matrix"
            : "Rectangular cross-collection overlap matrix"}
        </caption>
        <thead className="sticky top-0 z-20 bg-[#111827]">
          <tr>
            <th className="sticky left-0 z-30 min-w-40 border-b border-r border-white/10 bg-[#111827] px-3 py-3 text-left font-mono text-slate-500">
              {symmetric
                ? "Material ↓ / Material →"
                : "Collection A ↓ / Collection B →"}
            </th>
            {columnMaterialIds.map((materialId) => (
              <th
                key={materialId}
                className="min-w-20 max-w-28 border-b border-r border-white/[0.07] px-2 py-3 align-bottom font-mono font-normal"
                title={labelFor(materialById, materialId)}
              >
                <span
                  className="mx-auto mb-1 block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: colorById.get(materialId) }}
                />
                <span className="block max-w-24 truncate text-slate-400">
                  {materialById.get(materialId)?.formula ?? materialId}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rowMaterialIds.map((rowId) => (
            <tr key={rowId}>
              <th
                className="sticky left-0 z-10 max-w-40 border-b border-r border-white/[0.07] bg-[#111827] px-3 py-2 text-left font-mono font-normal text-slate-400"
                title={labelFor(materialById, rowId)}
              >
                <span
                  className="mr-2 inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: colorById.get(rowId) }}
                />
                {materialById.get(rowId)?.formula ?? rowId}
              </th>
              {columnMaterialIds.map((columnId) => {
                const diagonal = rowId === columnId;
                const count = diagonal
                  ? 0
                  : (counts.get(pairKey(rowId, columnId)) ?? 0);
                const active =
                  !diagonal && pairIsActive(activePair, rowId, columnId);
                return (
                  <td
                    key={columnId}
                    className="border-b border-r border-white/[0.06] p-1 text-center"
                  >
                    {diagonal ? (
                      <span
                        className="block rounded bg-white/[0.025] px-2 py-3 font-mono text-slate-700"
                        title="Self-comparison is not calculated"
                      >
                        —
                      </span>
                    ) : (
                      <button
                        type="button"
                        className={`relative block w-full rounded px-2 py-2.5 font-mono transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-300 ${active ? "ring-2 ring-cyan-300" : "hover:ring-1 hover:ring-white/20"}`}
                        style={{
                          color: count ? "#fed7aa" : "#64748b",
                          background: count
                            ? `rgba(251, 146, 60, ${Math.min(0.12 + count * 0.045, 0.72)})`
                            : "rgba(255,255,255,0.015)",
                        }}
                        onClick={() => onActivePair([rowId, columnId])}
                        aria-label={`${labelFor(materialById, rowId)} and ${labelFor(materialById, columnId)}: ${count} pairwise matches${active ? "; active pair" : ""}`}
                      >
                        {count}
                        {active && (
                          <span className="mt-0.5 block text-[7px] uppercase tracking-wider text-cyan-200">
                            active
                          </span>
                        )}
                      </button>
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

function orientMatch(match: PairwiseModeMatch, pair: MaterialPair) {
  if (match.materialAId === pair[0] && match.materialBId === pair[1]) {
    return { x: match.modeA, y: match.modeB };
  }
  if (match.materialAId === pair[1] && match.materialBId === pair[0]) {
    return { x: match.modeB, y: match.modeA };
  }
  return undefined;
}

function LegacyScatterView({
  activePair,
  matches,
  materialById,
  colorById,
  frequencyRangeCm1,
}: {
  activePair?: MaterialPair;
  matches: readonly PairwiseModeMatch[];
  materialById: ReadonlyMap<string, MaterialPhase>;
  colorById: ReadonlyMap<string, string>;
  frequencyRangeCm1: readonly [number, number];
}) {
  const points = useMemo(
    () =>
      activePair
        ? matches
            .map((match) => orientMatch(match, activePair))
            .filter((point): point is { x: RamanMode; y: RamanMode } =>
              Boolean(point),
            )
            .filter(
              ({ x, y }) =>
                x.shiftCm1 >= frequencyRangeCm1[0] &&
                x.shiftCm1 <= frequencyRangeCm1[1] &&
                y.shiftCm1 >= frequencyRangeCm1[0] &&
                y.shiftCm1 <= frequencyRangeCm1[1],
            )
        : [],
    [activePair, frequencyRangeCm1, matches],
  );

  if (!activePair) {
    return (
      <EmptyState
        title="No valid active pair"
        detail="Select exactly two materials, choose a matrix cell, or use the pair selector. Other selected materials will remain in the comparison set."
      />
    );
  }

  const [minimum, maximum] = frequencyRangeCm1;
  const size = 640;
  const padding = 62;
  const graphSize = size - padding * 2;
  const project = (value: number) =>
    padding + ((value - minimum) / Math.max(1, maximum - minimum)) * graphSize;
  const xLabel = labelFor(materialById, activePair[0]);
  const yLabel = labelFor(materialById, activePair[1]);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(30rem,42rem)_minmax(16rem,1fr)]">
      <div className="overflow-auto rounded-md border border-white/10 bg-[#0b0f1a] p-2">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="min-w-[34rem]"
          role="img"
          aria-labelledby="scatter-title scatter-description"
        >
          <title id="scatter-title">Active-pair Raman shift correlation</title>
          <desc id="scatter-description">
            {points.length} matches between {xLabel} and {yLabel}. Only the
            active pair is displayed.
          </desc>
          {Array.from({ length: 6 }, (_, index) => {
            const value = minimum + ((maximum - minimum) * index) / 5;
            const coordinate = project(value);
            return (
              <g key={index}>
                <line
                  x1={coordinate}
                  y1={padding}
                  x2={coordinate}
                  y2={size - padding}
                  stroke="rgba(255,255,255,.07)"
                />
                <line
                  x1={padding}
                  y1={size - coordinate}
                  x2={size - padding}
                  y2={size - coordinate}
                  stroke="rgba(255,255,255,.07)"
                />
                <text
                  x={coordinate}
                  y={size - padding + 22}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {Math.round(value)}
                </text>
                <text
                  x={padding - 10}
                  y={size - coordinate + 3}
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {Math.round(value)}
                </text>
              </g>
            );
          })}
          <line
            x1={padding}
            y1={size - padding}
            x2={size - padding}
            y2={padding}
            stroke="#67e8f9"
            strokeOpacity=".45"
            strokeDasharray="5 5"
          />
          <line
            x1={padding}
            y1={padding}
            x2={padding}
            y2={size - padding}
            stroke="#94a3b8"
          />
          <line
            x1={padding}
            y1={size - padding}
            x2={size - padding}
            y2={size - padding}
            stroke="#94a3b8"
          />
          {points.map(({ x, y }) => (
            <circle
              key={`${x.id}:${y.id}`}
              cx={project(x.shiftCm1)}
              cy={size - project(y.shiftCm1)}
              r="5"
              fill={colorById.get(activePair[0]) ?? "#67e8f9"}
              stroke={colorById.get(activePair[1]) ?? "#f472b6"}
              strokeWidth="2"
            >
              <title>
                {x.shiftCm1} cm⁻¹ ({(x.shiftCm1 * CM1_TO_THZ).toFixed(2)} THz)
                ↔ {y.shiftCm1} cm⁻¹ ({(y.shiftCm1 * CM1_TO_THZ).toFixed(2)}{" "}
                THz)
              </title>
            </circle>
          ))}
          <text
            x={size / 2}
            y={size - 12}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="monospace"
          >
            {materialById.get(activePair[0])?.formula ?? activePair[0]} · cm⁻¹
          </text>
          <text
            x="14"
            y={size / 2}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="11"
            fontFamily="monospace"
            transform={`rotate(-90 14 ${size / 2})`}
          >
            {materialById.get(activePair[1])?.formula ?? activePair[1]} · cm⁻¹
          </text>
        </svg>
      </div>
      <div className="space-y-3">
        <div className="rounded-md border border-cyan-300/20 bg-cyan-300/[0.04] p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
            Active pair
          </div>
          <div className="mt-2 text-sm text-slate-200">{xLabel}</div>
          <div className="my-1 font-mono text-xs text-slate-600">versus</div>
          <div className="text-sm text-slate-200">{yLabel}</div>
          <div className="mt-3 font-mono text-xs text-orange-300">
            {points.length} visible matches
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          Point tooltips provide cm⁻¹ and THz values. The dashed diagonal marks
          equal Raman shifts.
        </p>
      </div>
    </div>
  );
}

export function ModeTable({
  mode,
  onModeChange,
  matches,
  sharedBands,
  materialById,
  propertyLabelByRecordId,
}: {
  mode: TableMode;
  onModeChange: (mode: TableMode) => void;
  matches: readonly PairwiseModeMatch[];
  sharedBands: readonly SharedBand[];
  materialById: ReadonlyMap<string, MaterialPhase>;
  propertyLabelByRecordId: ReadonlyMap<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const normalizedQuery = query.trim().toLowerCase();
  const pairRows = useMemo(
    () =>
      [...matches]
        .filter((match) => {
          if (!normalizedQuery) return true;
          return [
            labelFor(materialById, match.materialAId),
            labelFor(materialById, match.materialBId),
            match.modeA.symmetry,
            match.modeB.symmetry,
            match.modeA.assignment,
            match.modeB.assignment,
            match.modeA.evidenceType,
            match.modeB.evidenceType,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery);
        })
        .sort((left, right) =>
          sortDirection === "asc"
            ? left.centerShiftCm1 - right.centerShiftCm1
            : right.centerShiftCm1 - left.centerShiftCm1,
        ),
    [matches, materialById, normalizedQuery, sortDirection],
  );
  const sharedRows = useMemo(
    () =>
      [...sharedBands]
        .filter((band) => {
          if (!normalizedQuery) return true;
          return [
            ...band.participatingMaterialIds.map((id) =>
              labelFor(materialById, id),
            ),
            ...band.symmetries,
            ...band.assignments,
            ...band.sourceIds,
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery);
        })
        .sort((left, right) =>
          sortDirection === "asc"
            ? left.centerShiftCm1 - right.centerShiftCm1
            : right.centerShiftCm1 - left.centerShiftCm1,
        ),
    [materialById, normalizedQuery, sharedBands, sortDirection],
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div
          className="flex rounded-md border border-white/10 bg-black/10 p-1"
          role="group"
          aria-label="Mode table view"
        >
          {(["pairwise", "shared"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={`rounded px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-cyan-300 ${mode === value ? "bg-cyan-300/15 text-cyan-200" : "text-slate-500 hover:text-slate-300"}`}
              aria-pressed={mode === value}
              onClick={() => onModeChange(value)}
            >
              {value === "pairwise" ? "Pairwise Matches" : "Shared Bands"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500">
            Filter rows
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-56 rounded border border-white/10 bg-slate-950 px-2 py-1.5 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
              placeholder="Material, symmetry, assignment…"
            />
          </label>
          <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500">
            Center sort
            <select
              value={sortDirection}
              onChange={(event) =>
                setSortDirection(event.target.value as "asc" | "desc")
              }
              className="rounded border border-white/10 bg-slate-950 px-2 py-1.5 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
            >
              <option value="asc">Low to high</option>
              <option value="desc">High to low</option>
            </select>
          </label>
        </div>
      </div>

      <div
        className="max-h-[34rem] overflow-auto rounded-md border border-white/10"
        tabIndex={0}
        aria-label={`Scrollable ${mode} table`}
      >
        {mode === "pairwise" ? (
          <table className="min-w-[72rem] w-full border-collapse text-[10px]">
            <thead className="sticky top-0 z-10 bg-[#111827] font-mono uppercase tracking-wider text-cyan-300">
              <tr>
                {[
                  "Center",
                  "Material A",
                  "Mode A",
                  "Material B",
                  "Mode B",
                  "Δ cm⁻¹",
                  "Evidence / sources",
                  "Electrodynamic annotations",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="border-b border-white/10 px-3 py-2 text-left font-medium"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pairRows.map((match) => (
                <tr
                  key={match.id}
                  className="border-b border-white/[0.055] align-top hover:bg-white/[0.02]"
                >
                  <td className="px-3 py-2 font-mono text-orange-200">
                    {match.centerShiftCm1.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    {labelFor(materialById, match.materialAId)}
                  </td>
                  <td className="px-3 py-2 text-slate-400">
                    <span className="font-mono text-slate-200">
                      {match.modeA.shiftCm1}
                    </span>{" "}
                    · {match.modeA.symmetry ?? "—"} ·{" "}
                    {match.modeA.assignment ?? "—"}
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    {labelFor(materialById, match.materialBId)}
                  </td>
                  <td className="px-3 py-2 text-slate-400">
                    <span className="font-mono text-slate-200">
                      {match.modeB.shiftCm1}
                    </span>{" "}
                    · {match.modeB.symmetry ?? "—"} ·{" "}
                    {match.modeB.assignment ?? "—"}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-300">
                    {match.absoluteDeltaCm1.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 text-slate-500">
                    {match.modeA.evidenceType}:{" "}
                    {match.modeA.sourceId ?? "source gap"} ·{" "}
                    {match.modeB.evidenceType}:{" "}
                    {match.modeB.sourceId ?? "source gap"}
                  </td>
                  <td className="px-3 py-2 text-slate-500">
                    <MaterialAnnotationSummary
                      materialIds={[match.materialAId, match.materialBId]}
                      annotationReferences={
                        match.electrodynamicAnnotationReferences
                      }
                      materialById={materialById}
                      propertyLabelByRecordId={propertyLabelByRecordId}
                    />
                  </td>
                </tr>
              ))}
              {!pairRows.length && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-16 text-center font-mono text-slate-500"
                  >
                    Zero pairwise matches for the current selection and filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="min-w-[78rem] w-full border-collapse text-[10px]">
            <thead className="sticky top-0 z-10 bg-[#090e13] font-mono uppercase tracking-wider text-cyan-300">
              <tr>
                {[
                  "Center",
                  "Range / span",
                  "Coverage",
                  "Participating materials",
                  "Mode frequencies",
                  "Symmetries",
                  "Assignments",
                  "Electrodynamic annotations",
                  "Evidence / sources",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="border-b border-white/10 px-3 py-2 text-left font-medium"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sharedRows.map((band) => (
                <tr
                  key={band.id}
                  className="border-b border-white/[0.055] align-top hover:bg-white/[0.02]"
                >
                  <td className="px-3 py-2 font-mono text-amber-200">
                    {band.centerShiftCm1.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-400">
                    {band.minimumShiftCm1.toFixed(1)}–
                    {band.maximumShiftCm1.toFixed(1)} ·{" "}
                    {band.spreadCm1.toFixed(1)}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-300">
                    {band.participantCount}/{band.totalSelectedMaterialCount}
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    {band.participatingMaterialIds
                      .map((id) => labelFor(materialById, id))
                      .join(" · ")}
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-400">
                    {band.representatives
                      .map(
                        ({ mode }) =>
                          `${mode.shiftCm1}${mode.relativeIntensity === undefined ? "" : ` (${mode.relativeIntensity})`}`,
                      )
                      .join(" · ")}
                  </td>
                  <td className="px-3 py-2 text-slate-400">
                    {band.symmetries.join(" · ") || "—"}
                  </td>
                  <td className="px-3 py-2 text-slate-400">
                    {band.assignments.join(" · ") || "—"}
                  </td>
                  <td className="px-3 py-2 text-slate-500">
                    <MaterialAnnotationSummary
                      materialIds={band.participatingMaterialIds}
                      annotationReferences={
                        band.electrodynamicAnnotationReferences
                      }
                      materialById={materialById}
                      propertyLabelByRecordId={propertyLabelByRecordId}
                    />
                  </td>
                  <td className="px-3 py-2 text-slate-500">
                    {band.sourceIds.join(" · ") || "Legacy provenance gap"}
                  </td>
                </tr>
              ))}
              {!sharedRows.length && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-16 text-center font-mono text-slate-500"
                  >
                    Zero shared bands meet the current participation threshold.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
