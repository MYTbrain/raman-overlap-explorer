import { useMemo, useState } from "react";
import type {
  MaterialPhase,
  PropertyFilter,
  PropertyFilterLogic,
} from "@/lib/comparisonEngine";
import {
  buildPropertyFilterResult,
  propertiesByMaterialId,
  propertyDefinitionById,
  propertyDefinitions,
  structuredElectrodynamicProperties,
  type PropertyDefinition,
  type StructuredElectrodynamicProperty,
} from "@/lib/electrodynamicProperties";

type DraftFilter = {
  propertyType: string;
  kind: "numeric" | "boolean" | "categorical";
  minimumValue: string;
  maximumValue: string;
  booleanValue: "true" | "false";
  categoricalValue: string;
};

function firstKind(
  definition: PropertyDefinition | undefined,
): DraftFilter["kind"] {
  return definition?.valueKinds[0] ?? "categorical";
}

function labelFilter(filter: PropertyFilter): string {
  const definition = propertyDefinitionById.get(filter.propertyType);
  const label = definition?.label ?? filter.propertyType;
  if (filter.kind === "boolean")
    return `${label} = ${filter.value ? "Yes" : "No"}`;
  if (filter.kind === "categorical")
    return `${label} = ${filter.values.join(" or ")}`;
  const bounds = [
    filter.minimumValue === undefined ? "−∞" : filter.minimumValue,
    filter.maximumValue === undefined ? "+∞" : filter.maximumValue,
  ];
  const unit = filter.unit && filter.unit !== "1" ? ` ${filter.unit}` : "";
  return `${label} ${bounds[0]}–${bounds[1]}${unit}`;
}

function propertyValueLabel(record: StructuredElectrodynamicProperty): string {
  const unit = record.unit && record.unit !== "1" ? ` ${record.unit}` : "";
  if (record.numericValue !== undefined) return `${record.numericValue}${unit}`;
  if (record.minimumValue !== undefined && record.maximumValue !== undefined)
    return `${record.minimumValue}–${record.maximumValue}${unit}`;
  if (record.minimumValue !== undefined)
    return `≥ ${record.minimumValue}${unit}`;
  if (record.maximumValue !== undefined)
    return `≤ ${record.maximumValue}${unit}`;
  if (record.booleanValue !== undefined)
    return record.booleanValue ? "Yes" : "No";
  return record.categoricalValue ?? record.textValue ?? "Descriptive only";
}

export function PropertyDiscoveryPanel({
  materials,
  selectedMaterialIds,
  filters,
  logic,
  onFiltersChange,
  onLogicChange,
  onAddMaterial,
  onSelectAllMatching,
  showSelectedSummary = true,
}: {
  materials: readonly MaterialPhase[];
  selectedMaterialIds: readonly string[];
  filters: readonly PropertyFilter[];
  logic: PropertyFilterLogic;
  onFiltersChange: (filters: PropertyFilter[]) => void;
  onLogicChange: (logic: PropertyFilterLogic) => void;
  onAddMaterial: (materialId: string) => void;
  onSelectAllMatching: (materialIds: readonly string[]) => void;
  showSelectedSummary?: boolean;
}) {
  const firstDefinition: PropertyDefinition = propertyDefinitions[0];
  const [draft, setDraft] = useState<DraftFilter>({
    propertyType: firstDefinition.id,
    kind: firstKind(firstDefinition),
    minimumValue: "",
    maximumValue: "",
    booleanValue: "true",
    categoricalValue: firstDefinition.categoricalOptions?.[0] ?? "",
  });
  const materialById = useMemo(
    () => new Map(materials.map((material) => [material.id, material])),
    [materials],
  );
  const result = useMemo(
    () =>
      buildPropertyFilterResult(
        materials.map(({ id }) => id),
        structuredElectrodynamicProperties,
        filters,
        logic,
      ),
    [filters, logic, materials],
  );
  const selectedMaterials = selectedMaterialIds
    .map((id) => materialById.get(id))
    .filter((material): material is MaterialPhase => Boolean(material));
  const draftDefinition = propertyDefinitionById.get(draft.propertyType);
  const selectedComparisonSummary = useMemo(() => {
    if (!selectedMaterialIds.length)
      return { shared: [], contrasting: [], modeEffects: [] };

    const recordsByType = new Map<string, Map<string, Set<string>>>();
    const modeEffects: {
      id: string;
      material: string;
      label: string;
      detail: string;
      rangeCm1?: readonly [number, number];
      severity?: "high" | "medium" | "low";
    }[] = [];
    for (const materialId of selectedMaterialIds) {
      for (const record of propertiesByMaterialId.get(materialId) ?? []) {
        if (record.legacyContext === "mode-insight") {
          modeEffects.push({
            id: record.id,
            material: materialById.get(materialId)?.name ?? materialId,
            label:
              propertyDefinitionById.get(record.propertyType)?.label ??
              record.legacyLabel ??
              record.propertyType,
            detail: record.significance,
            rangeCm1: record.modeRangeCm1,
            severity: record.severity,
          });
        }
        if (!propertyDefinitionById.has(record.propertyType)) continue;
        const valuesByMaterial =
          recordsByType.get(record.propertyType) ??
          new Map<string, Set<string>>();
        const values = valuesByMaterial.get(materialId) ?? new Set<string>();
        values.add(propertyValueLabel(record));
        valuesByMaterial.set(materialId, values);
        recordsByType.set(record.propertyType, valuesByMaterial);
      }
    }

    const shared: string[] = [];
    const contrasting: string[] = [];
    recordsByType.forEach((valuesByMaterial, propertyType) => {
      const definition = propertyDefinitionById.get(propertyType);
      const label = definition?.label ?? propertyType;
      const uniqueValues = new Set(
        Array.from(valuesByMaterial.values()).flatMap((values) =>
          Array.from(values),
        ),
      );
      if (
        valuesByMaterial.size === selectedMaterialIds.length &&
        uniqueValues.size === 1
      ) {
        shared.push(`${label}: ${Array.from(uniqueValues)[0]}`);
      } else if (valuesByMaterial.size >= 2 && uniqueValues.size >= 2) {
        contrasting.push(`${label}: ${Array.from(uniqueValues).join(" / ")}`);
      }
    });
    return { shared, contrasting, modeEffects };
  }, [materialById, selectedMaterialIds]);

  function selectDefinition(propertyType: string) {
    const definition = propertyDefinitionById.get(propertyType);
    setDraft({
      propertyType,
      kind: firstKind(definition),
      minimumValue: "",
      maximumValue: "",
      booleanValue: "true",
      categoricalValue: definition?.categoricalOptions?.[0] ?? "",
    });
  }

  function addFilter() {
    let filter: PropertyFilter;
    if (draft.kind === "boolean") {
      filter = {
        kind: "boolean",
        propertyType: draft.propertyType,
        value: draft.booleanValue === "true",
      };
    } else if (draft.kind === "categorical") {
      if (!draft.categoricalValue) return;
      filter = {
        kind: "categorical",
        propertyType: draft.propertyType,
        values: [draft.categoricalValue],
      };
    } else {
      if (!draft.minimumValue && !draft.maximumValue) return;
      filter = {
        kind: "numeric",
        propertyType: draft.propertyType,
        minimumValue: draft.minimumValue
          ? Number(draft.minimumValue)
          : undefined,
        maximumValue: draft.maximumValue
          ? Number(draft.maximumValue)
          : undefined,
        unit: draftDefinition?.canonicalUnit,
      };
    }
    onFiltersChange([...filters, filter]);
  }

  return (
    <div
      className={
        showSelectedSummary
          ? "grid gap-5 xl:grid-cols-[minmax(24rem,0.9fr)_minmax(32rem,1.4fr)]"
          : "max-w-3xl"
      }
    >
      <section
        className="space-y-4"
        aria-labelledby="property-discovery-heading"
      >
        <div>
          <h3
            id="property-discovery-heading"
            className="font-mono text-xs uppercase tracking-widest text-cyan-200"
          >
            Compound discovery
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Structured filters use only explicitly curated values. Descriptive
            text is never parsed into an unsupported number.
          </p>
        </div>

        <div className="rounded-md border border-white/10 bg-black/10 p-4">
          <div className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500 md:col-span-2">
              Property
              <select
                value={draft.propertyType}
                onChange={(event) => selectDefinition(event.target.value)}
                className="rounded border border-white/10 bg-slate-950 px-2 py-2 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
              >
                {(
                  [
                    "electronic",
                    "dielectric-polar",
                    "magnetic-coupled",
                    "optical-phononic",
                  ] as const
                ).map((domain) => (
                  <optgroup key={domain} label={domain.replaceAll("-", " / ")}>
                    {propertyDefinitions
                      .filter((definition) => definition.domain === domain)
                      .map((definition) => (
                        <option key={definition.id} value={definition.id}>
                          {definition.label}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>

            {draftDefinition && draftDefinition.valueKinds.length > 1 && (
              <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500 md:col-span-2">
                Value type
                <select
                  value={draft.kind}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      kind: event.target.value as DraftFilter["kind"],
                    }))
                  }
                  className="rounded border border-white/10 bg-slate-950 px-2 py-2 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
                >
                  {draftDefinition.valueKinds.map((kind) => (
                    <option key={kind} value={kind}>
                      {kind}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {draft.kind === "numeric" && (
              <>
                <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500">
                  Minimum{" "}
                  {draftDefinition?.canonicalUnit
                    ? `(${draftDefinition.canonicalUnit})`
                    : ""}
                  <input
                    type="number"
                    value={draft.minimumValue}
                    onChange={(event) =>
                      setDraft((value) => ({
                        ...value,
                        minimumValue: event.target.value,
                      }))
                    }
                    className="rounded border border-white/10 bg-slate-950 px-2 py-2 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
                  />
                </label>
                <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500">
                  Maximum{" "}
                  {draftDefinition?.canonicalUnit
                    ? `(${draftDefinition.canonicalUnit})`
                    : ""}
                  <input
                    type="number"
                    value={draft.maximumValue}
                    onChange={(event) =>
                      setDraft((value) => ({
                        ...value,
                        maximumValue: event.target.value,
                      }))
                    }
                    className="rounded border border-white/10 bg-slate-950 px-2 py-2 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
                  />
                </label>
              </>
            )}
            {draft.kind === "boolean" && (
              <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500 md:col-span-2">
                Required value
                <select
                  value={draft.booleanValue}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      booleanValue: event.target.value as "true" | "false",
                    }))
                  }
                  className="rounded border border-white/10 bg-slate-950 px-2 py-2 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
                >
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </label>
            )}
            {draft.kind === "categorical" && (
              <label className="grid gap-1 font-mono text-[9px] uppercase tracking-wider text-slate-500 md:col-span-2">
                Category
                <select
                  value={draft.categoricalValue}
                  onChange={(event) =>
                    setDraft((value) => ({
                      ...value,
                      categoricalValue: event.target.value,
                    }))
                  }
                  className="rounded border border-white/10 bg-slate-950 px-2 py-2 text-[11px] normal-case tracking-normal text-slate-200 outline-none focus-visible:border-cyan-300"
                >
                  {(draftDefinition?.categoricalOptions ?? []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <button
            type="button"
            className="mt-3 rounded border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-cyan-200 hover:bg-cyan-300/15 focus-visible:outline-2 focus-visible:outline-cyan-300"
            onClick={addFilter}
          >
            Add property filter
          </button>
        </div>

        <div className="rounded-md border border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <fieldset className="flex gap-3">
              <legend className="sr-only">Property filter logic</legend>
              {(["all", "any"] as const).map((value) => (
                <label
                  key={value}
                  className="flex items-center gap-1.5 font-mono text-[10px] text-slate-400"
                >
                  <input
                    type="radio"
                    name="property-filter-logic"
                    checked={logic === value}
                    onChange={() => onLogicChange(value)}
                    className="accent-cyan-300"
                  />
                  Match {value}
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              className="font-mono text-[10px] text-slate-500 hover:text-slate-300 focus-visible:outline-2 focus-visible:outline-cyan-300"
              onClick={() => onFiltersChange([])}
            >
              Clear filters
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {filters.map((filter, index) => (
              <button
                key={`${filter.propertyType}:${filter.kind}:${index}`}
                type="button"
                title="Remove filter"
                className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.06] px-2.5 py-1 font-mono text-[9px] text-cyan-100 hover:border-rose-300/40 focus-visible:outline-2 focus-visible:outline-cyan-300"
                onClick={() =>
                  onFiltersChange(
                    filters.filter(
                      (_, candidateIndex) => candidateIndex !== index,
                    ),
                  )
                }
              >
                {labelFilter(filter)} ×
              </button>
            ))}
            {!filters.length && (
              <span className="text-xs text-slate-600">No active filters.</span>
            )}
          </div>
        </div>

        <div
          className={`rounded-md border p-4 ${result.isZeroResult ? "border-rose-300/25 bg-rose-300/[0.04]" : "border-emerald-300/20 bg-emerald-300/[0.035]"}`}
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xl text-slate-100">
                {result.visibleResultCount}
              </span>
              <span className="ml-2 text-xs text-slate-500">
                matching materials
              </span>
            </div>
            <button
              type="button"
              disabled={!result.matchingMaterialIds.length}
              className="rounded border border-emerald-300/25 bg-emerald-300/[0.07] px-3 py-2 font-mono text-[9px] uppercase tracking-wider text-emerald-200 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-cyan-300"
              onClick={() => onSelectAllMatching(result.matchingMaterialIds)}
            >
              Select all matching
            </button>
          </div>
          {result.isZeroResult && (
            <p className="mt-2 text-xs text-rose-200">
              No curated record satisfies the active filters. The application
              will not substitute the full catalog.
            </p>
          )}
          {!result.isZeroResult && result.hasActiveFilters && (
            <div className="mt-3 max-h-44 space-y-1 overflow-auto">
              {result.matchingMaterialIds.map((materialId) => {
                const material = materialById.get(materialId);
                if (!material) return null;
                const selected = selectedMaterialIds.includes(materialId);
                return (
                  <div
                    key={materialId}
                    className="flex items-center justify-between gap-3 rounded bg-black/10 px-2 py-1.5"
                  >
                    <span className="min-w-0 truncate text-xs text-slate-300">
                      {material.name}{" "}
                      <span className="font-mono text-slate-500">
                        {material.formula}
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={selected}
                      onClick={() => onAddMaterial(materialId)}
                      className="shrink-0 rounded px-2 py-1 font-mono text-[9px] text-cyan-200 hover:bg-cyan-300/10 disabled:text-slate-600 focus-visible:outline-2 focus-visible:outline-cyan-300"
                    >
                      {selected ? "Selected" : "Add"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {showSelectedSummary && (
        <section aria-labelledby="selected-property-heading">
          <h3
            id="selected-property-heading"
            className="font-mono text-xs uppercase tracking-widest text-cyan-200"
          >
            Selected material properties
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Structured fields retain descriptive significance and disclose
            evidence gaps.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-md border border-cyan-300/15 bg-cyan-300/[0.025] p-3">
              <h4 className="font-mono text-[9px] uppercase tracking-wider text-cyan-200">
                Shared structured properties
              </h4>
              {selectedComparisonSummary.shared.length ? (
                <ul className="mt-2 space-y-1 text-[10px] leading-4 text-slate-400">
                  {selectedComparisonSummary.shared.map((value) => (
                    <li key={value}>{value}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[10px] leading-4 text-slate-600">
                  No identical curated value spans the complete selection.
                </p>
              )}
            </div>
            <div className="rounded-md border border-orange-300/15 bg-orange-300/[0.025] p-3">
              <h4 className="font-mono text-[9px] uppercase tracking-wider text-orange-200">
                Contrasting structured properties
              </h4>
              {selectedComparisonSummary.contrasting.length ? (
                <ul className="mt-2 space-y-1 text-[10px] leading-4 text-slate-400">
                  {selectedComparisonSummary.contrasting.map((value) => (
                    <li key={value}>{value}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[10px] leading-4 text-slate-600">
                  No cross-material contrast is supported by the curated
                  records.
                </p>
              )}
            </div>
            <div className="rounded-md border border-amber-300/15 bg-amber-300/[0.025] p-3">
              <h4 className="font-mono text-[9px] uppercase tracking-wider text-amber-200">
                Mode-coupled annotations
              </h4>
              {selectedComparisonSummary.modeEffects.length ? (
                <ul className="mt-2 max-h-48 space-y-1 overflow-auto pr-1 text-[10px] leading-4 text-slate-400">
                  {selectedComparisonSummary.modeEffects.map((effect) => (
                    <li key={effect.id}>
                      <span className="text-slate-300">{effect.material}</span>{" "}
                      · {effect.label}
                      {effect.rangeCm1
                        ? ` · ${effect.rangeCm1[0]}–${effect.rangeCm1[1]} cm⁻¹`
                        : ""}
                      {effect.severity ? ` · ${effect.severity}` : ""}:{" "}
                      {effect.detail}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[10px] leading-4 text-slate-600">
                  No mode-specific electrodynamic annotation is curated for this
                  selection.
                </p>
              )}
            </div>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {selectedMaterials.map((material) => {
              const records = propertiesByMaterialId.get(material.id) ?? [];
              return (
                <article
                  key={material.id}
                  className="rounded-md border border-white/10 bg-white/[0.018] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm text-slate-200">
                        {material.name}
                      </h4>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {material.formula} ·{" "}
                        {material.phase ?? "phase not recorded"}
                      </div>
                    </div>
                    <span className="rounded border border-white/10 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-slate-500">
                      {records.length} records
                    </span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {records.slice(0, 7).map((record) => {
                      const definition = propertyDefinitionById.get(
                        record.propertyType,
                      );
                      const value = propertyValueLabel(record);
                      return (
                        <div
                          key={record.id}
                          className="border-l border-white/10 pl-2"
                        >
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[9px]">
                            <span className="text-cyan-200">
                              {definition?.label ??
                                record.legacyLabel ??
                                record.propertyType}
                            </span>
                            <span className="text-slate-300">{value}</span>
                            <span
                              className={
                                record.provenanceStatus === "sourced"
                                  ? "text-emerald-300"
                                  : "text-amber-300"
                              }
                            >
                              {record.provenanceStatus === "sourced"
                                ? "sourced"
                                : "source gap"}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10px] leading-4 text-slate-500">
                            {record.significance}
                          </p>
                        </div>
                      );
                    })}
                    {!records.length && (
                      <p className="text-xs text-slate-600">
                        No structured electrodynamic record is curated for this
                        material phase.
                      </p>
                    )}
                    {records.length > 7 && (
                      <p className="font-mono text-[9px] text-slate-600">
                        + {records.length - 7} additional descriptive records
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
            {!selectedMaterials.length && (
              <div className="col-span-full rounded-md border border-dashed border-white/10 px-5 py-16 text-center font-mono text-xs text-slate-600">
                Select materials to inspect property records.
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
