import { useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  CheckCircle2,
  Database,
  ExternalLink,
  FileSearch,
  FlaskConical,
  Link2,
  Search,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import type {
  EvidenceSource,
  MaterialPhase,
  RamanEvidenceType,
  RamanMeasurementConditions,
} from "@/lib/comparisonEngine";
import {
  propertiesByMaterialId,
  propertyDefinitionById,
} from "@/lib/electrodynamicProperties";
import {
  CATALOG_CORPUS_VERSION,
  curationIssueCatalog,
  evidenceSourceCatalog,
  materialProvenanceById,
  sourceById,
  spectrumByMaterialId,
} from "@/lib/materialCatalog";
import {
  materialThzEvidenceReviewById,
  type MaterialThzReviewStatus,
} from "@/lib/thzReview";

const thzStatusMeta: Record<
  MaterialThzReviewStatus,
  { label: string; className: string }
> = {
  "direct-thz": {
    label: "Direct THz",
    className: "border-cyan-300/20 bg-cyan-300/[0.045] text-cyan-200",
  },
  "far-infrared": {
    label: "Far IR",
    className: "border-orange-300/20 bg-orange-300/[0.045] text-orange-200",
  },
  "context-only": {
    label: "Context only",
    className: "border-slate-400/20 bg-slate-300/[0.035] text-slate-400",
  },
  "reviewed-gap": {
    label: "Reviewed gap",
    className: "border-amber-300/20 bg-amber-300/[0.035] text-amber-200",
  },
};

type EvidenceScope = "selected" | "all";

const RAMAN_SHIFT_TO_THZ = 0.0299792458;
const propertyRecordById = new Map(
  Array.from(propertiesByMaterialId.values())
    .flat()
    .map((record) => [record.id, record]),
);

function propertyEvidenceRowId(recordId: string): string {
  return `property-evidence-record-${encodeURIComponent(recordId)}`;
}

function sourceUrl(source: EvidenceSource): string | undefined {
  return (
    source.permanentUrl ??
    (source.doi ? `https://doi.org/${source.doi}` : undefined)
  );
}

function sourceCitation(source: EvidenceSource): string {
  const authors = source.authors?.length
    ? source.authors.length > 3
      ? `${source.authors.slice(0, 3).join(", ")}, et al. `
      : `${source.authors.join(", ")}. `
    : "";
  const year = source.publicationYear ? ` (${source.publicationYear}).` : ".";
  return `${authors}${source.title}${year}`;
}

function sourceKindLabel(source: EvidenceSource): string {
  if (source.databaseName) return source.databaseName;
  return source.kind?.replaceAll("-", " ") ?? "source";
}

function formatRamanConditions(
  conditions: RamanMeasurementConditions | undefined,
): string {
  if (!conditions) return "No spectrum-level conditions recorded";
  const values = [
    conditions.sampleForm,
    conditions.temperatureK !== undefined
      ? `${conditions.temperatureK} K`
      : undefined,
    conditions.pressureGPa !== undefined
      ? `${conditions.pressureGPa} GPa`
      : undefined,
    conditions.excitationWavelengthNm !== undefined
      ? `${conditions.excitationWavelengthNm} nm excitation`
      : undefined,
    conditions.orientation,
    conditions.crystallinity,
    conditions.strainPercent !== undefined
      ? `${conditions.strainPercent}% strain`
      : undefined,
    conditions.notes,
  ].filter((value): value is string => Boolean(value));
  return values.length
    ? values.join(" · ")
    : "No spectrum-level conditions recorded";
}

export function EvidenceMethodsView({
  materials,
  selectedMaterialIds,
  focusedMaterialId,
  focusedPropertyRecordId,
  onClearFocus,
}: {
  materials: readonly MaterialPhase[];
  selectedMaterialIds: readonly string[];
  focusedMaterialId?: string;
  focusedPropertyRecordId?: string;
  onClearFocus?: () => void;
}) {
  const [scope, setScope] = useState<EvidenceScope>("selected");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | NonNullable<EvidenceSource["kind"]>>(
    "all",
  );
  const [modeQuery, setModeQuery] = useState("");
  const [modeEvidenceType, setModeEvidenceType] = useState<
    "all" | RamanEvidenceType
  >("all");
  const allSources: readonly EvidenceSource[] = evidenceSourceCatalog;
  const materialById = useMemo(
    () => new Map(materials.map((material) => [material.id, material])),
    [materials],
  );
  const focusedPropertyRecord = focusedPropertyRecordId
    ? propertyRecordById.get(focusedPropertyRecordId)
    : undefined;
  const effectiveFocusedMaterialId =
    focusedPropertyRecord?.materialId ?? focusedMaterialId;
  const visibleMaterials = useMemo(() => {
    if (effectiveFocusedMaterialId) {
      const focused = materialById.get(effectiveFocusedMaterialId);
      if (focused) return [focused];
    }
    if (scope === "all") return [...materials];
    return selectedMaterialIds
      .map((id) => materialById.get(id))
      .filter((material): material is MaterialPhase => Boolean(material));
  }, [
    effectiveFocusedMaterialId,
    materialById,
    materials,
    scope,
    selectedMaterialIds,
  ]);

  const activateScope = (nextScope: EvidenceScope) => {
    setScope(nextScope);
    if (effectiveFocusedMaterialId) onClearFocus?.();
  };

  const directSourceUsage = useMemo(() => {
    const usage = new Map<
      string,
      { materialIds: Set<string>; modeCount: number; propertyCount: number }
    >();
    const touch = (sourceId: string) => {
      const current = usage.get(sourceId) ?? {
        materialIds: new Set<string>(),
        modeCount: 0,
        propertyCount: 0,
      };
      usage.set(sourceId, current);
      return current;
    };
    for (const material of materials) {
      const provenance = materialProvenanceById.get(material.id);
      for (const sourceId of [
        ...(provenance?.identitySourceIds ?? []),
        ...(provenance?.phaseSourceIds ?? []),
        ...(provenance?.spectrumSourceIds ?? []),
      ]) {
        touch(sourceId).materialIds.add(material.id);
      }
      for (const mode of spectrumByMaterialId.get(material.id)?.modes ?? []) {
        if (!mode.sourceId) continue;
        const record = touch(mode.sourceId);
        record.materialIds.add(material.id);
        record.modeCount += 1;
      }
      for (const property of propertiesByMaterialId.get(material.id) ?? []) {
        if (!property.sourceId) continue;
        const record = touch(property.sourceId);
        record.materialIds.add(material.id);
        record.propertyCount += 1;
      }
    }
    return usage;
  }, [materials]);

  const directRelevantSourceIds = useMemo(() => {
    const ids = new Set<string>();
    for (const material of visibleMaterials) {
      const provenance = materialProvenanceById.get(material.id);
      for (const id of [
        ...(provenance?.identitySourceIds ?? []),
        ...(provenance?.phaseSourceIds ?? []),
        ...(provenance?.spectrumSourceIds ?? []),
      ])
        ids.add(id);
      for (const mode of spectrumByMaterialId.get(material.id)?.modes ?? [])
        if (mode.sourceId) ids.add(mode.sourceId);
      for (const property of propertiesByMaterialId.get(material.id) ?? [])
        if (property.sourceId) ids.add(property.sourceId);
    }
    return ids;
  }, [visibleMaterials]);

  const modeEvidenceRows = useMemo(() => {
    const normalized = modeQuery.trim().toLocaleLowerCase("en-US");
    return visibleMaterials.flatMap((material) => {
      const spectrum = spectrumByMaterialId.get(material.id);
      return (spectrum?.modes ?? [])
        .filter(
          (mode) =>
            modeEvidenceType === "all" ||
            mode.evidenceType === modeEvidenceType,
        )
        .filter((mode) => {
          if (!normalized) return true;
          const source = mode.sourceId
            ? sourceById.get(mode.sourceId)
            : undefined;
          return [
            material.name,
            material.formula,
            material.phase,
            material.polymorph,
            mode.shiftCm1.toString(),
            (mode.shiftCm1 * RAMAN_SHIFT_TO_THZ).toFixed(3),
            mode.symmetry,
            mode.assignment,
            mode.evidenceType,
            mode.sourceId,
            source?.title,
            source?.doi,
            formatRamanConditions(spectrum?.conditions),
          ]
            .filter(Boolean)
            .join(" ")
            .toLocaleLowerCase("en-US")
            .includes(normalized);
        })
        .map((mode) => ({ material, mode, spectrum }));
    });
  }, [modeEvidenceType, modeQuery, visibleMaterials]);

  const visibleCurationIssues = useMemo(() => {
    const visibleMaterialIds = new Set(
      visibleMaterials.map((material) => material.id),
    );
    return curationIssueCatalog.filter((issue) =>
      issue.materialIds.some((materialId) =>
        visibleMaterialIds.has(materialId),
      ),
    );
  }, [visibleMaterials]);

  const filteredSources = allSources.filter((source) => {
    if (kind !== "all" && source.kind !== kind) return false;
    if (!directRelevantSourceIds.has(source.id)) return false;
    const normalized = query.trim().toLocaleLowerCase("en-US");
    if (!normalized) return true;
    const usage = directSourceUsage.get(source.id);
    const materialNames = Array.from(usage?.materialIds ?? [])
      .map((id) => materialById.get(id)?.name ?? id)
      .join(" ");
    return [
      source.id,
      source.title,
      source.doi,
      source.databaseName,
      source.authors?.join(" "),
      materialNames,
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("en-US")
      .includes(normalized);
  });

  const selectedModeCount = visibleMaterials.flatMap(
    (material) => spectrumByMaterialId.get(material.id)?.modes ?? [],
  ).length;
  const selectedSourcedModeCount = visibleMaterials
    .flatMap((material) => spectrumByMaterialId.get(material.id)?.modes ?? [])
    .filter((mode) => Boolean(mode.sourceId)).length;
  const selectedProperties = visibleMaterials.flatMap(
    (material) => propertiesByMaterialId.get(material.id) ?? [],
  );
  const selectedSourcedProperties = selectedProperties.filter(
    (property) =>
      property.provenanceStatus === "sourced" && Boolean(property.sourceId),
  );
  const directSourceCount = directRelevantSourceIds.size;
  const directThzMaterialCount = visibleMaterials.filter(
    (material) =>
      materialThzEvidenceReviewById.get(material.id)?.status === "direct-thz",
  ).length;
  const farInfraredMaterialCount = visibleMaterials.filter(
    (material) =>
      materialThzEvidenceReviewById.get(material.id)?.status === "far-infrared",
  ).length;
  const focusedThzReview = effectiveFocusedMaterialId
    ? materialThzEvidenceReviewById.get(effectiveFocusedMaterialId)
    : undefined;

  useEffect(() => {
    if (!focusedPropertyRecordId || !focusedPropertyRecord) return;
    const timeoutId = window.setTimeout(() => {
      const row = document.getElementById(
        propertyEvidenceRowId(focusedPropertyRecordId),
      );
      row?.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });
      row?.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [focusedPropertyRecord, focusedPropertyRecordId]);

  return (
    <div className="space-y-7">
      <section aria-labelledby="evidence-overview-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="evidence-overview-heading"
              className="font-mono text-xs uppercase tracking-widest text-cyan-200"
            >
              Evidence trail
            </h3>
            <p className="mt-1 max-w-4xl text-xs leading-5 text-slate-400">
              Follow each phase, Raman mode, and electrodynamic record back to
              its source and measurement context. Missing documentation is shown
              explicitly and never interpreted as a negative result.
            </p>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Corpus {CATALOG_CORPUS_VERSION}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Evidence scope
          </span>
          <div
            role="group"
            aria-label="Choose evidence material scope"
            className="inline-flex overflow-hidden rounded-md border border-white/10 bg-black/15"
          >
            <button
              type="button"
              aria-pressed={!effectiveFocusedMaterialId && scope === "selected"}
              onClick={() => activateScope("selected")}
              className={`px-3 py-2 font-mono text-[11px] uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-300 ${
                !effectiveFocusedMaterialId && scope === "selected"
                  ? "bg-cyan-300/[0.11] text-cyan-100"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
              }`}
            >
              Selected materials ({selectedMaterialIds.length})
            </button>
            <button
              type="button"
              aria-pressed={!effectiveFocusedMaterialId && scope === "all"}
              onClick={() => activateScope("all")}
              className={`border-l border-white/10 px-3 py-2 font-mono text-[11px] uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-300 ${
                !effectiveFocusedMaterialId && scope === "all"
                  ? "bg-cyan-300/[0.11] text-cyan-100"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
              }`}
            >
              All {materials.length} materials
            </button>
          </div>
          {effectiveFocusedMaterialId && (
            <span className="font-mono text-[11px] text-cyan-200">
              {focusedPropertyRecord
                ? "Focused property record active"
                : "Focused material active"}
            </span>
          )}
        </div>
        {effectiveFocusedMaterialId &&
          materialById.get(effectiveFocusedMaterialId) && (
            <div className="mt-3 rounded border border-cyan-300/20 bg-cyan-300/[0.04] px-3 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-100">
                <span className="inline-flex items-center gap-2">
                  <FileSearch size={13} /> Focused evidence:{" "}
                  {materialById.get(effectiveFocusedMaterialId)?.name}
                </span>
                {onClearFocus && (
                  <button
                    type="button"
                    onClick={onClearFocus}
                    className="font-mono text-[11px] uppercase tracking-wider text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                  >
                    Return to{" "}
                    {scope === "selected"
                      ? "selected materials"
                      : `all ${materials.length} materials`}
                  </button>
                )}
              </div>
              {focusedPropertyRecord && (
                <p className="mt-1.5 pl-5 font-mono text-[11px] text-cyan-200">
                  Focused property record:{" "}
                  {propertyDefinitionById.get(
                    focusedPropertyRecord.propertyType,
                  )?.label ?? focusedPropertyRecord.propertyType}{" "}
                  <span className="text-slate-400">
                    ({focusedPropertyRecord.id})
                  </span>
                </p>
              )}
              {focusedThzReview && (
                <p className="mt-1.5 max-w-4xl pl-5 text-[11px] leading-5 text-slate-300">
                  <span className="mr-2 font-mono uppercase text-cyan-300/75">
                    {thzStatusMeta[focusedThzReview.status].label}
                  </span>
                  {focusedThzReview.summary}
                </p>
              )}
            </div>
          )}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-md border border-cyan-300/15 bg-cyan-300/[0.025] p-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-200">
              Material phases
            </div>
            <div className="mt-2 font-mono text-2xl text-slate-100">
              {visibleMaterials.length}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              in the current evidence scope
            </p>
          </div>
          <div className="rounded-md border border-orange-300/15 bg-orange-300/[0.025] p-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-orange-200">
              Raman provenance
            </div>
            <div className="mt-2 font-mono text-2xl text-slate-100">
              {selectedSourcedModeCount}
              <span className="text-sm text-slate-400">
                {" "}
                / {selectedModeCount}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              modes with direct source identifiers
            </p>
          </div>
          <div className="rounded-md border border-emerald-300/15 bg-emerald-300/[0.025] p-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-200">
              Property provenance
            </div>
            <div className="mt-2 font-mono text-2xl text-slate-100">
              {selectedSourcedProperties.length}
              <span className="text-sm text-slate-400">
                {" "}
                / {selectedProperties.length}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              {directThzMaterialCount} direct-THz · {farInfraredMaterialCount}{" "}
              far-IR phases
            </p>
          </div>
          <div className="rounded-md border border-amber-300/15 bg-amber-300/[0.025] p-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-amber-200">
              Direct source records
            </div>
            <div className="mt-2 font-mono text-2xl text-slate-100">
              {directSourceCount}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              linked directly within this scope
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="coverage-matrix-heading">
        <h3
          id="coverage-matrix-heading"
          className="font-mono text-[11px] uppercase tracking-widest text-slate-300"
        >
          Record-level coverage matrix
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Counts link the phase identity, measured Raman modes, and curated
          THz/electrodynamic records for every visible material.
        </p>
        <div
          role="region"
          aria-label="Record-level coverage matrix; scroll horizontally to see all columns"
          tabIndex={0}
          className="mt-3 overflow-x-auto rounded-md border border-white/[0.08] focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead className="sticky top-0 z-20 bg-[#0b111d]">
              <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <th className="sticky left-0 top-0 z-30 bg-[#0b111d] px-3 py-2 font-normal">
                  Material phase
                </th>
                <th className="px-3 py-2 text-center font-normal">Identity</th>
                <th className="px-3 py-2 text-center font-normal">Phase</th>
                <th className="px-3 py-2 text-center font-normal">
                  Raman modes
                </th>
                <th className="px-3 py-2 text-center font-normal">
                  THz review
                </th>
                <th className="px-3 py-2 text-center font-normal">
                  Property records
                </th>
                <th className="px-3 py-2 font-normal">Curation status</th>
              </tr>
            </thead>
            <tbody>
              {visibleMaterials.map((material) => {
                const provenance = materialProvenanceById.get(material.id);
                const modes =
                  spectrumByMaterialId.get(material.id)?.modes ?? [];
                const sourcedModes = modes.filter(
                  (mode) => mode.sourceId,
                ).length;
                const sourcedProperties = (
                  propertiesByMaterialId.get(material.id) ?? []
                ).filter(
                  (property) =>
                    property.provenanceStatus === "sourced" &&
                    property.sourceId,
                ).length;
                const issues = curationIssueCatalog.filter((issue) =>
                  (issue.materialIds as readonly string[]).includes(
                    material.id,
                  ),
                );
                const thzReview = materialThzEvidenceReviewById.get(
                  material.id,
                );
                const thzMeta = thzReview
                  ? thzStatusMeta[thzReview.status]
                  : undefined;
                return (
                  <tr
                    key={material.id}
                    className="border-b border-white/[0.055]"
                  >
                    <th className="sticky left-0 z-10 bg-[#0b111d] px-3 py-2.5 font-normal">
                      <span className="block text-xs text-slate-200">
                        {material.name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {material.formula} ·{" "}
                        {material.phase ??
                          material.polymorph ??
                          "phase recorded"}
                      </span>
                    </th>
                    <td className="px-3 py-2.5 text-center">
                      {provenance?.identitySourceIds.length ? (
                        <CheckCircle2
                          size={13}
                          className="mx-auto text-emerald-300"
                          aria-label={`${provenance.identitySourceIds.length} identity sources`}
                        />
                      ) : (
                        <TriangleAlert
                          size={13}
                          className="mx-auto text-amber-300/70"
                          aria-label="Identity source gap"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-[11px] text-slate-300">
                      {provenance?.phaseSourceIds.length ?? 0}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-[11px] text-slate-300">
                      {sourcedModes} / {modes.length}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {thzReview && thzMeta ? (
                        <details className="group text-left">
                          <summary
                            aria-label={`${thzMeta.label} review details for ${material.name}`}
                            className={`inline-flex cursor-pointer list-none rounded border px-2 py-1 font-mono text-[11px] uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-cyan-300 ${thzMeta.className}`}
                          >
                            {thzMeta.label}
                          </summary>
                          <p className="mt-2 w-72 max-w-[70vw] text-[11px] leading-5 text-slate-300">
                            {thzReview.summary}
                          </p>
                          {thzReview.sourceIds.length > 0 && (
                            <div className="mt-2 w-80 max-w-[72vw] border-t border-white/[0.08] pt-2 text-left">
                              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                                Review-rationale citations
                              </p>
                              <p className="mt-1 text-[11px] leading-5 text-slate-400">
                                These sources explain the review status; they
                                are not automatically direct, phase-specific
                                material support.
                              </p>
                              <ul className="mt-1.5 space-y-1.5">
                                {thzReview.sourceIds.map((sourceId) => {
                                  const source = sourceById.get(sourceId);
                                  const url = source
                                    ? sourceUrl(source)
                                    : undefined;
                                  return (
                                    <li
                                      key={sourceId}
                                      className="text-[11px] leading-5 text-slate-400"
                                    >
                                      {source ? (
                                        url ? (
                                          <a
                                            href={url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-start gap-1 text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                                          >
                                            <span>
                                              {sourceCitation(source)}
                                            </span>
                                            <ExternalLink
                                              size={10}
                                              className="mt-1 shrink-0"
                                            />
                                          </a>
                                        ) : (
                                          sourceCitation(source)
                                        )
                                      ) : (
                                        <span className="text-amber-200">
                                          Missing source record: {sourceId}
                                        </span>
                                      )}
                                      <span className="ml-2 font-mono text-slate-500">
                                        {sourceId}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          )}
                        </details>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-center font-mono text-[11px] text-slate-300">
                      {sourcedProperties}
                    </td>
                    <td className="px-3 py-2.5 text-[11px] leading-5 text-slate-400">
                      {issues.length ? (
                        issues
                          .map((issue) => `${issue.state}: ${issue.summary}`)
                          .join(" · ")
                      ) : (
                        <span className="text-emerald-300/60">
                          No open curation issue
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="raman-evidence-ledger-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="raman-evidence-ledger-heading"
              className="font-mono text-[11px] uppercase tracking-widest text-slate-300"
            >
              Per-Raman-mode evidence ledger
            </h3>
            <p className="mt-1 max-w-4xl text-xs leading-5 text-slate-400">
              Every peak remains attached to its material phase, measurement
              context, evidence basis, and direct source record. THz values are
              unit conversions of Raman shift, not independent claims of THz
              activity.
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {modeEvidenceRows.length} of {selectedModeCount} modes
          </span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(16rem,1fr)_12rem]">
          <label className="relative">
            <span className="sr-only">Search Raman mode evidence</span>
            <Search
              size={13}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={modeQuery}
              onChange={(event) => setModeQuery(event.target.value)}
              placeholder="Search material, shift, assignment, method, or source…"
              className="control-input pl-9"
            />
          </label>
          <label>
            <span className="sr-only">Filter Raman evidence type</span>
            <select
              value={modeEvidenceType}
              onChange={(event) =>
                setModeEvidenceType(
                  event.target.value as typeof modeEvidenceType,
                )
              }
              className="control-input"
            >
              <option value="all">All evidence types</option>
              <option value="experimental">Experimental</option>
              <option value="reference">Reference</option>
              <option value="computed">Computed</option>
            </select>
          </label>
        </div>
        <div
          role="region"
          aria-label="Per-Raman-mode evidence ledger; scroll horizontally to see all columns"
          tabIndex={0}
          className="mt-3 max-h-[38rem] overflow-auto rounded-md border border-white/[0.08] focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <table className="w-full min-w-[1180px] border-collapse text-left">
            <thead className="sticky top-0 z-20 bg-[#0b111d]">
              <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <th className="sticky left-0 top-0 z-30 bg-[#0b111d] px-3 py-2 font-normal">
                  Material phase
                </th>
                <th className="px-3 py-2 font-normal">Raman shift</th>
                <th className="px-3 py-2 font-normal">Symmetry / assignment</th>
                <th className="px-3 py-2 font-normal">Evidence type</th>
                <th className="px-3 py-2 font-normal">Direct source</th>
                <th className="px-3 py-2 font-normal">
                  Spectrum / sample / conditions
                </th>
              </tr>
            </thead>
            <tbody>
              {modeEvidenceRows.map(({ material, mode, spectrum }) => {
                const source = mode.sourceId
                  ? sourceById.get(mode.sourceId)
                  : undefined;
                const url = source ? sourceUrl(source) : undefined;
                return (
                  <tr
                    key={mode.id}
                    className="border-b border-white/[0.055] align-top"
                  >
                    <th className="sticky left-0 z-10 bg-[#0b111d] px-3 py-3 font-normal">
                      <span className="block text-xs text-slate-200">
                        {material.name}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-slate-400">
                        {material.formula} ·{" "}
                        {material.phase ??
                          material.polymorph ??
                          "phase recorded"}
                      </span>
                    </th>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-300">
                      <span className="block text-cyan-200">
                        {mode.shiftCm1.toLocaleString("en-US", {
                          maximumFractionDigits: 3,
                        })}{" "}
                        cm⁻¹
                      </span>
                      <span className="mt-1 block">
                        {(mode.shiftCm1 * RAMAN_SHIFT_TO_THZ).toFixed(3)} THz
                      </span>
                      {mode.uncertaintyCm1 !== undefined && (
                        <span className="mt-1 block text-slate-400">
                          ±{mode.uncertaintyCm1} cm⁻¹
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-[11px] leading-5 text-slate-300">
                      <span className="block font-mono text-cyan-200">
                        {mode.symmetry ?? "Not assigned"}
                      </span>
                      <span className="block max-w-sm text-slate-400">
                        {mode.assignment ?? "No assignment recorded"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex rounded border border-white/10 bg-white/[0.025] px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-slate-300">
                        {mode.evidenceType}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[11px] leading-5 text-slate-400">
                      {source && url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-sm items-start gap-1 text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                        >
                          <span>{source.title}</span>
                          <ExternalLink size={11} className="mt-1 shrink-0" />
                        </a>
                      ) : source ? (
                        <span>{source.title}</span>
                      ) : (
                        <span className="text-amber-200">
                          No mode-level source linked
                        </span>
                      )}
                      {mode.sourceId && (
                        <span className="mt-1 block font-mono text-slate-400">
                          {mode.sourceId}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-[11px] leading-5 text-slate-400">
                      <span className="block text-slate-300">
                        {spectrum?.label ?? spectrum?.id ?? "Spectrum record"}
                      </span>
                      <span className="block max-w-md">
                        {formatRamanConditions(spectrum?.conditions)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!modeEvidenceRows.length && (
          <div className="mt-3 rounded-md border border-dashed border-white/10 p-5 text-xs text-slate-400">
            No Raman mode record matches the current scope and filters.
          </div>
        )}
      </section>

      <section aria-labelledby="methods-heading">
        <h3
          id="methods-heading"
          className="font-mono text-[11px] uppercase tracking-widest text-slate-300"
        >
          Methods and interpretation rules
        </h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[
            {
              Icon: Database,
              title: "Phase-resolved identity",
              text: "Each material ID represents one named phase or sample class. Conflicting phase labels remain separate curation issues until a phase-specific source resolves them.",
            },
            {
              Icon: FlaskConical,
              title: "Raman records",
              text: "Peak positions retain evidence type, source ID, uncertainty when reported, and spectrum-level conditions. Reference peaks are not silently promoted to new measurements.",
            },
            {
              Icon: Link2,
              title: "Overlap calculation",
              text: "A pair matches when the absolute Raman-shift difference is within the user tolerance. Shared bands require the selected minimum number of distinct materials.",
            },
            {
              Icon: ShieldCheck,
              title: "THz applicability",
              text: "A Raman shift may be displayed in THz units, but it is labeled THz-active only when a source documents the relevant electric, magnetic, carrier, or polar-lattice response.",
            },
            {
              Icon: BookMarked,
              title: "Measurement basis",
              text: "Direct measurements, measurement-derived values, first-principles results, and curated references remain distinguishable throughout the active property ledger. Unsourced legacy cards are archival and excluded from modelling.",
            },
            {
              Icon: TriangleAlert,
              title: "Missing evidence",
              text: "Every material has a dated THz review status. A reviewed gap or empty mechanism cell means no qualifying phase-specific record was located; it is not a claim that the material lacks that response.",
            },
          ].map(({ Icon, title, text }) => (
            <article
              key={title}
              className="rounded-md border border-white/[0.08] bg-black/10 p-4"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-cyan-200">
                <Icon size={12} /> {title}
              </div>
              <p className="mt-2 text-[11px] leading-5 text-slate-400">
                {text}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="property-evidence-heading">
        <h3
          id="property-evidence-heading"
          className="font-mono text-[11px] uppercase tracking-widest text-slate-300"
        >
          Property evidence records
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Measurement method, sample conditions, frequency window, and evidence
          basis remain attached to every active electrodynamic record.
        </p>
        <div
          role="region"
          aria-label="Property evidence records; scroll horizontally to see all columns"
          tabIndex={0}
          className="mt-3 overflow-x-auto rounded-md border border-white/[0.08] focus-visible:outline-2 focus-visible:outline-cyan-300"
        >
          <table className="w-full min-w-[980px] border-collapse text-left">
            <thead className="sticky top-0 z-20 bg-[#0b111d]">
              <tr className="border-b border-white/10 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                <th className="sticky left-0 top-0 z-30 bg-[#0b111d] px-3 py-2 font-normal">
                  Material
                </th>
                <th className="px-3 py-2 font-normal">Response</th>
                <th className="px-3 py-2 font-normal">Method & basis</th>
                <th className="px-3 py-2 font-normal">Window / conditions</th>
                <th className="px-3 py-2 font-normal">Source</th>
              </tr>
            </thead>
            <tbody>
              {selectedSourcedProperties.map((property) => {
                const material = materialById.get(property.materialId);
                const source = property.sourceId
                  ? sourceById.get(property.sourceId)
                  : undefined;
                const propertyLabel =
                  propertyDefinitionById.get(property.propertyType)?.label ??
                  property.propertyType;
                const isFocused = property.id === focusedPropertyRecordId;
                const unit =
                  property.unit && property.unit !== "1"
                    ? ` ${property.unit}`
                    : "";
                const value =
                  property.minimumValue !== undefined &&
                  property.maximumValue !== undefined
                    ? `${property.minimumValue}–${property.maximumValue}${unit}`
                    : property.maximumValue !== undefined
                      ? `≤ ${property.maximumValue}${unit}`
                      : property.minimumValue !== undefined
                        ? `≥ ${property.minimumValue}${unit}`
                        : property.numericValue !== undefined
                          ? `${property.numericValue}${unit}`
                          : (property.categoricalValue ??
                            property.textValue ??
                            (property.booleanValue
                              ? "Observed"
                              : "Documented"));
                const range = property.frequencyRangeTHz
                  ? `${property.frequencyRangeTHz[0]}–${property.frequencyRangeTHz[1]} THz`
                  : "Frequency range in source record";
                return (
                  <tr
                    key={property.id}
                    id={propertyEvidenceRowId(property.id)}
                    data-property-record-id={property.id}
                    data-focused={isFocused ? "true" : undefined}
                    tabIndex={isFocused ? 0 : -1}
                    aria-current={isFocused ? "true" : undefined}
                    aria-label={`${isFocused ? "Focused " : ""}property evidence record ${propertyLabel} for ${material?.name ?? property.materialId}`}
                    className={`scroll-mt-24 border-b border-white/[0.055] align-top focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-300 ${
                      isFocused
                        ? "bg-cyan-300/[0.08] shadow-[inset_3px_0_0_rgba(103,232,249,.85)]"
                        : ""
                    }`}
                  >
                    <td
                      className={`sticky left-0 z-10 px-3 py-3 text-xs text-slate-200 ${
                        isFocused ? "bg-[#10242c]" : "bg-[#0b111d]"
                      }`}
                    >
                      {material?.name ?? property.materialId}
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-[11px] text-slate-200">
                        {propertyLabel}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-cyan-200">
                        {value}
                      </div>
                      <p className="mt-1 max-w-md text-[11px] leading-5 text-slate-400">
                        {property.significance}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-[11px] leading-5 text-slate-400">
                      <span className="block text-slate-300">
                        {property.method ?? "Method documented by source"}
                      </span>
                      <span className="font-mono text-[11px] uppercase">
                        {property.measurementBasis?.replaceAll("-", " ") ??
                          property.evidenceType}
                        {property.thzApplicability
                          ? ` · ${property.thzApplicability.replaceAll("-", " ")}`
                          : ""}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[11px] leading-5 text-slate-400">
                      <span className="block text-slate-300">{range}</span>
                      {property.measurementFrequencyHz !== undefined && (
                        <span className="block">
                          Reference frequency:{" "}
                          {property.measurementFrequencyHz.toLocaleString(
                            "en-US",
                          )}{" "}
                          Hz ({" "}
                          {(
                            property.measurementFrequencyHz / 1e12
                          ).toLocaleString("en-US", {
                            maximumFractionDigits: 6,
                          })}{" "}
                          THz)
                        </span>
                      )}
                      {property.temperatureRangeK && (
                        <span className="block">
                          {property.temperatureRangeK[0]}–
                          {property.temperatureRangeK[1]} K
                        </span>
                      )}
                      {property.temperatureK !== undefined && (
                        <span className="block">
                          Reference temperature: {property.temperatureK} K
                        </span>
                      )}
                      {property.sampleForm && (
                        <span className="block">{property.sampleForm}</span>
                      )}
                      {property.crystalDirection && (
                        <span className="block">
                          {property.crystalDirection}
                        </span>
                      )}
                      {property.conditionsNote && (
                        <span className="block max-w-sm">
                          {property.conditionsNote}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-[11px] leading-5 text-slate-400">
                      {source ? (
                        <a
                          href={sourceUrl(source)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-xs items-start gap-1 text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                        >
                          <span>{source.title}</span>
                          <ExternalLink size={10} className="mt-0.5 shrink-0" />
                        </a>
                      ) : (
                        property.sourceId
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!selectedSourcedProperties.length && (
          <div className="mt-3 rounded-md border border-dashed border-white/10 p-5 text-xs text-slate-400">
            No source-backed electrodynamic record is currently linked to this
            scope.
          </div>
        )}
      </section>

      <section aria-labelledby="source-registry-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="source-registry-heading"
              className="font-mono text-[11px] uppercase tracking-widest text-slate-300"
            >
              Source registry
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Direct material support only: search titles, authors, identifiers,
              or material names. Curation-issue citations are listed separately
              in the issue trail below and are not counted as support for every
              affected material.
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {filteredSources.length} of {allSources.length} records
          </span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(16rem,1fr)_12rem]">
          <label className="relative">
            <span className="sr-only">Search evidence sources</span>
            <Search
              size={13}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search sources, DOI, or material…"
              className="control-input pl-9"
            />
          </label>
          <label>
            <span className="sr-only">Filter source kind</span>
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as typeof kind)}
              className="control-input"
            >
              <option value="all">All source types</option>
              <option value="publication">Publications</option>
              <option value="database">Databases</option>
              <option value="repository">Repository records</option>
              <option value="other">Other</option>
            </select>
          </label>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {filteredSources.map((source) => {
            const usage = directSourceUsage.get(source.id);
            const linkedMaterials = Array.from(usage?.materialIds ?? []).map(
              (id) => materialById.get(id)?.name ?? id,
            );
            const url = sourceUrl(source);
            return (
              <article
                key={source.id}
                className="rounded-md border border-white/[0.08] bg-black/10 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] uppercase tracking-wider text-cyan-200">
                      {sourceKindLabel(source)} · {source.id}
                    </div>
                    <h4 className="mt-1 text-xs leading-5 text-slate-200">
                      {sourceCitation(source)}
                    </h4>
                  </div>
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open source: ${source.title}`}
                      className="shrink-0 rounded p-1.5 text-cyan-300/75 hover:bg-cyan-300/[0.07] hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-cyan-300"
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
                {source.doi && (
                  <div className="mt-2 font-mono text-[11px] text-slate-400">
                    DOI {source.doi}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-slate-400">
                  <span className="rounded border border-white/10 px-2 py-1">
                    {usage?.modeCount ?? 0} Raman modes
                  </span>
                  <span className="rounded border border-white/10 px-2 py-1">
                    {usage?.propertyCount ?? 0} property records
                  </span>
                  <span className="rounded border border-white/10 px-2 py-1">
                    {usage?.materialIds.size ?? 0} materials
                  </span>
                </div>
                {linkedMaterials.length > 0 && (
                  <p className="mt-3 text-[11px] leading-5 text-slate-400">
                    Supports: {linkedMaterials.join(" · ")}
                  </p>
                )}
                {source.redistributionNotes && (
                  <details className="mt-3">
                    <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-wider text-slate-400 focus-visible:outline-2 focus-visible:outline-cyan-300">
                      Curation and reuse note
                    </summary>
                    <p className="mt-2 text-[11px] leading-5 text-slate-400">
                      {source.redistributionNotes}
                    </p>
                  </details>
                )}
              </article>
            );
          })}
        </div>
        {!filteredSources.length && (
          <div className="mt-4 rounded-md border border-dashed border-white/10 p-6 text-center text-xs text-slate-400">
            No source record matches the current search.
          </div>
        )}
      </section>

      <section aria-labelledby="curation-ledger-heading">
        <h3
          id="curation-ledger-heading"
          className="font-mono text-[11px] uppercase tracking-widest text-slate-300"
        >
          Curation issue ledger
        </h3>
        <div className="mt-3 space-y-2">
          {visibleCurationIssues.map((issue) => (
            <details
              key={issue.id}
              className={`rounded-md border px-4 py-3 ${issue.state === "open" ? "border-amber-300/15 bg-amber-300/[0.025]" : "border-emerald-300/15 bg-emerald-300/[0.025]"}`}
            >
              <summary
                className={`flex cursor-pointer list-none items-center gap-2 text-xs focus-visible:outline-2 focus-visible:outline-cyan-300 ${issue.state === "open" ? "text-amber-200" : "text-emerald-200"}`}
              >
                {issue.state === "open" ? (
                  <TriangleAlert size={12} />
                ) : (
                  <CheckCircle2 size={12} />
                )}
                <span className="font-mono text-[11px] uppercase tracking-wider">
                  {issue.state}
                </span>
                {issue.summary}
              </summary>
              <p className="mt-2 pl-5 text-[11px] leading-5 text-slate-400">
                {issue.detail}
              </p>
              <div className="mt-3 border-t border-white/[0.07] pt-3 pl-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  Issue-trail citations
                </p>
                <p className="mt-1 max-w-4xl text-[11px] leading-5 text-slate-400">
                  These records document this curation decision as a group. They
                  are not treated as direct support for every material named by
                  the issue.
                </p>
                <ul className="mt-2 space-y-1.5">
                  {issue.sourceIds.map((sourceId) => {
                    const source = sourceById.get(sourceId);
                    const url = source ? sourceUrl(source) : undefined;
                    return (
                      <li
                        key={sourceId}
                        className="text-[11px] leading-5 text-slate-400"
                      >
                        {source ? (
                          url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-start gap-1 text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                            >
                              <span>{sourceCitation(source)}</span>
                              <ExternalLink
                                size={10}
                                className="mt-1 shrink-0"
                              />
                            </a>
                          ) : (
                            sourceCitation(source)
                          )
                        ) : (
                          <span className="text-amber-200">
                            Missing source record: {sourceId}
                          </span>
                        )}
                        <span className="ml-2 font-mono text-slate-500">
                          {sourceId}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </details>
          ))}
          {!visibleCurationIssues.length && (
            <div className="rounded-md border border-dashed border-white/10 p-5 text-xs text-slate-400">
              No curation issue is linked to the current material scope.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
