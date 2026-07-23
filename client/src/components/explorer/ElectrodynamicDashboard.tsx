import {
  Activity,
  Atom,
  BookOpen,
  CircuitBoard,
  Gauge,
  Magnet,
  Radio,
  Sparkles,
  Waves,
} from "lucide-react";
import type {
  MaterialPhase,
  PropertyFilter,
  PropertyFilterLogic,
} from "@/lib/comparisonEngine";
import {
  propertiesByMaterialId,
  propertyDefinitionById,
  type ElectrodynamicMechanism,
  type PropertyDomain,
  type StructuredElectrodynamicProperty,
} from "@/lib/electrodynamicProperties";
import { PropertyDiscoveryPanel } from "./PropertyDiscoveryPanel";

const domainOrder = [
  "electronic",
  "dielectric-polar",
  "magnetic-coupled",
  "optical-phononic",
] as const satisfies readonly PropertyDomain[];

const domainMeta = {
  electronic: {
    label: "Charge transport",
    description: "Band, carrier, conductivity, and free-carrier response",
    Icon: CircuitBoard,
    accent: "text-cyan-200",
    border: "border-cyan-300/20",
    fill: "bg-cyan-300/[0.035]",
  },
  "dielectric-polar": {
    label: "Dielectric & polar",
    description: "Permittivity, loss, polarization, and soft-mode behavior",
    Icon: Gauge,
    accent: "text-amber-200",
    border: "border-amber-300/20",
    fill: "bg-amber-300/[0.035]",
  },
  "magnetic-coupled": {
    label: "Magnetic & coupled",
    description: "Spin resonances, magnons, and lattice coupling",
    Icon: Magnet,
    accent: "text-emerald-200",
    border: "border-emerald-300/20",
    fill: "bg-emerald-300/[0.035]",
  },
  "optical-phononic": {
    label: "Phononic & optical",
    description: "Polar phonons, polaritons, and nonlinear THz response",
    Icon: Waves,
    accent: "text-orange-200",
    border: "border-orange-300/20",
    fill: "bg-orange-300/[0.035]",
  },
} as const;

const mechanismOrder = [
  "polar-lattice",
  "dielectric",
  "charge-transport",
  "magnetic",
  "coupled-excitation",
  "nonlinear-optical",
] as const satisfies readonly ElectrodynamicMechanism[];

const mechanismMeta = {
  "polar-lattice": {
    label: "Polar lattice",
    Icon: Atom,
    mark: "bg-orange-300",
  },
  dielectric: { label: "Dielectric", Icon: Gauge, mark: "bg-amber-300" },
  "charge-transport": {
    label: "Charge",
    Icon: CircuitBoard,
    mark: "bg-cyan-300",
  },
  magnetic: { label: "Magnetic", Icon: Magnet, mark: "bg-emerald-300" },
  "coupled-excitation": {
    label: "Coupled",
    Icon: Activity,
    mark: "bg-rose-300",
  },
  "nonlinear-optical": {
    label: "Nonlinear",
    Icon: Sparkles,
    mark: "bg-sky-300",
  },
} as const;

function domainFor(
  record: StructuredElectrodynamicProperty,
): PropertyDomain | undefined {
  return propertyDefinitionById.get(record.propertyType)?.domain;
}

function isThzActiveEvidence(
  record: StructuredElectrodynamicProperty,
): boolean {
  return (
    record.thzApplicability === "direct-thz" ||
    record.thzApplicability === "far-infrared"
  );
}

function formatValue(record: StructuredElectrodynamicProperty): string {
  const suffix = record.unit && record.unit !== "1" ? ` ${record.unit}` : "";
  if (record.minimumValue !== undefined && record.maximumValue !== undefined)
    return `${record.minimumValue}–${record.maximumValue}${suffix}`;
  if (record.minimumValue !== undefined)
    return `≥ ${record.minimumValue}${suffix}`;
  if (record.maximumValue !== undefined)
    return `≤ ${record.maximumValue}${suffix}`;
  if (record.numericValue !== undefined)
    return `${record.numericValue}${suffix}`;
  if (record.booleanValue !== undefined)
    return record.booleanValue ? "Observed" : "Not observed";
  return record.categoricalValue ?? record.textValue ?? "Documented";
}

function conciseValue(record: StructuredElectrodynamicProperty): string {
  const label =
    propertyDefinitionById.get(record.propertyType)?.label ??
    record.legacyLabel ??
    record.propertyType;
  return `${label}: ${formatValue(record)}`;
}

function rangeLabel(record: StructuredElectrodynamicProperty): string {
  const range = record.frequencyRangeTHz;
  if (!range) return "";
  if (range[0] === range[1])
    return `${range[0].toFixed(range[0] < 10 ? 2 : 1)} THz`;
  return `${range[0].toFixed(range[0] < 10 ? 2 : 1)}–${range[1].toFixed(range[1] < 10 ? 2 : 1)} THz`;
}

export function ElectrodynamicDashboard({
  materials,
  selectedMaterialIds,
  filters,
  logic,
  onFiltersChange,
  onLogicChange,
  onAddMaterial,
  onSelectAllMatching,
  onShowEvidence,
}: {
  materials: readonly MaterialPhase[];
  selectedMaterialIds: readonly string[];
  filters: readonly PropertyFilter[];
  logic: PropertyFilterLogic;
  onFiltersChange: (filters: PropertyFilter[]) => void;
  onLogicChange: (logic: PropertyFilterLogic) => void;
  onAddMaterial: (materialId: string) => void;
  onSelectAllMatching: (materialIds: readonly string[]) => void;
  onShowEvidence: (materialId?: string) => void;
}) {
  const materialById = new Map(
    materials.map((material) => [material.id, material]),
  );
  const selectedMaterials = selectedMaterialIds
    .map((id) => materialById.get(id))
    .filter((material): material is MaterialPhase => Boolean(material));
  const selectedRecords = selectedMaterialIds.flatMap(
    (id) => propertiesByMaterialId.get(id) ?? [],
  );
  const sourcedRecords = selectedRecords.filter(
    (record) => record.provenanceStatus === "sourced",
  );
  const thzActiveRecords = sourcedRecords.filter(isThzActiveEvidence);
  const comparablePropertyTypes = Array.from(
    new Set(sourcedRecords.map(({ propertyType }) => propertyType)),
  ).sort((left, right) => {
    const leftDefinition = propertyDefinitionById.get(left);
    const rightDefinition = propertyDefinitionById.get(right);
    const leftDomain = leftDefinition
      ? domainOrder.indexOf(leftDefinition.domain)
      : domainOrder.length;
    const rightDomain = rightDefinition
      ? domainOrder.indexOf(rightDefinition.domain)
      : domainOrder.length;
    return (
      leftDomain - rightDomain ||
      (leftDefinition?.label ?? left).localeCompare(
        rightDefinition?.label ?? right,
      )
    );
  });
  const rangedRecords = thzActiveRecords.filter(
    (
      record,
    ): record is StructuredElectrodynamicProperty & {
      frequencyRangeTHz: readonly [number, number];
    } => Boolean(record.frequencyRangeTHz),
  );
  const axisMinimum = 0.05;
  const maximumTHz = Math.max(
    1,
    ...rangedRecords.map(({ frequencyRangeTHz }) => frequencyRangeTHz[1]),
  );
  const axisMaximum = 10 ** Math.ceil(Math.log10(maximumTHz));
  const logMinimum = Math.log10(axisMinimum);
  const logSpan = Math.log10(axisMaximum) - logMinimum;
  const frequencyPosition = (frequencyTHz: number) =>
    ((Math.log10(Math.max(axisMinimum, frequencyTHz)) - logMinimum) / logSpan) *
    100;
  const axisTicks = [0.05, 0.1, 1, 10, 100, 1000].filter(
    (tick) => tick <= axisMaximum,
  );

  return (
    <div className="space-y-6">
      <section aria-labelledby="domain-overview-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="domain-overview-heading"
              className="font-mono text-xs uppercase tracking-widest text-cyan-200"
            >
              Electrodynamic response atlas
            </h3>
            <p className="mt-1 max-w-4xl text-xs leading-5 text-slate-400">
              All response domains remain visible together. Colored marks
              identify documented mechanisms; every sourced value retains its
              measurement basis, conditions, and literature link.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onShowEvidence()}
            className="instrument-button"
          >
            <BookOpen size={12} /> Open evidence & methods
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {domainOrder.map((domain) => {
            const meta = domainMeta[domain];
            const records = selectedRecords.filter(
              (record) => domainFor(record) === domain,
            );
            const sourceBacked = records.filter(
              (record) => record.provenanceStatus === "sourced",
            );
            const representedMaterials = new Set(
              sourceBacked.map(({ materialId }) => materialId),
            ).size;
            return (
              <div
                key={domain}
                className={`rounded-md border ${meta.border} ${meta.fill} p-4`}
              >
                <div
                  className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider ${meta.accent}`}
                >
                  <meta.Icon size={13} /> {meta.label}
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono text-2xl text-slate-100">
                    {representedMaterials}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    of {selectedMaterials.length} materials
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-4 text-slate-400">
                  {meta.description}
                </p>
                <div
                  className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]"
                  aria-label={`${representedMaterials} of ${selectedMaterials.length} selected materials have source-backed ${meta.label.toLowerCase()} records`}
                >
                  <div
                    className="h-full bg-current opacity-70"
                    style={{
                      width: `${selectedMaterials.length ? (representedMaterials / selectedMaterials.length) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="value-matrix-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="value-matrix-heading"
              className="font-mono text-[11px] uppercase tracking-widest text-slate-200"
            >
              Comparable property values
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Every active source-backed value is aligned by material and
              property. Multiple specimen-scoped values remain separate; a dash
              means not yet documented.
            </p>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {comparablePropertyTypes.length} property types ·{" "}
            {sourcedRecords.length} records
          </span>
        </div>
        {comparablePropertyTypes.length ? (
          <div
            className="mt-3 overflow-x-auto rounded-md border border-white/[0.08] focus-visible:outline-2 focus-visible:outline-cyan-300"
            role="region"
            aria-label="Scrollable comparable electrodynamic property values"
            tabIndex={0}
          >
            <table
              className="border-collapse text-left"
              style={{
                minWidth: `${Math.max(760, 210 + comparablePropertyTypes.length * 150)}px`,
              }}
            >
              <thead className="sticky top-0 z-20 bg-[#090e13]">
                <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="sticky left-0 z-30 w-[210px] bg-[#090e13] px-3 py-2 font-normal">
                    Material phase
                  </th>
                  {comparablePropertyTypes.map((propertyType) => (
                    <th
                      key={propertyType}
                      className="w-[150px] px-3 py-2 align-bottom font-normal"
                    >
                      {propertyDefinitionById.get(propertyType)?.label ??
                        propertyType}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedMaterials.map((material) => (
                  <tr
                    key={material.id}
                    className="border-b border-white/[0.055]"
                  >
                    <th className="sticky left-0 z-10 bg-[#0b111d] px-3 py-2.5 font-normal">
                      <button
                        type="button"
                        onClick={() => onShowEvidence(material.id)}
                        className="text-left focus-visible:outline-2 focus-visible:outline-cyan-300"
                      >
                        <span className="block text-xs text-slate-100">
                          {material.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {material.formula}
                        </span>
                      </button>
                    </th>
                    {comparablePropertyTypes.map((propertyType) => {
                      const matching = (
                        propertiesByMaterialId.get(material.id) ?? []
                      ).filter(
                        (record) =>
                          record.provenanceStatus === "sourced" &&
                          record.propertyType === propertyType,
                      );
                      return (
                        <td
                          key={propertyType}
                          className="px-3 py-2.5 align-top text-[11px] leading-4 text-slate-300"
                        >
                          {matching.length ? (
                            <button
                              type="button"
                              onClick={() => onShowEvidence(material.id)}
                              aria-label={`${material.name}, ${propertyDefinitionById.get(propertyType)?.label ?? propertyType}: ${matching.map(formatValue).join("; ")}. Open evidence.`}
                              className="w-full rounded text-left focus-visible:outline-2 focus-visible:outline-cyan-300"
                            >
                              {matching.map((record) => (
                                <span key={record.id} className="block">
                                  <span className="text-slate-100">
                                    {formatValue(record)}
                                  </span>
                                  {record.frequencyRangeTHz && (
                                    <span className="mt-0.5 block font-mono text-[10px] text-cyan-200/80">
                                      {rangeLabel(record)}
                                    </span>
                                  )}
                                </span>
                              ))}
                            </button>
                          ) : (
                            <span
                              className="text-slate-500"
                              aria-label="Not yet documented"
                            >
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-3 rounded-md border border-dashed border-white/10 p-5 text-xs text-slate-400">
            No source-backed electrodynamic value is currently documented for
            this selection.
          </div>
        )}
      </section>

      <section aria-labelledby="mechanism-map-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3
              id="mechanism-map-heading"
              className="font-mono text-[10px] uppercase tracking-widest text-slate-300"
            >
              THz-active mechanism map
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              A filled cell means the mechanism is explicitly supported by a
              cited record. A dash means not yet documented, not a claim of
              absence.
            </p>
          </div>
          <div className="font-mono text-[11px] text-slate-400">
            {thzActiveRecords.length} direct THz / far-IR records ·{" "}
            {sourcedRecords.length} total source-backed records
          </div>
        </div>
        <div
          className="mt-3 overflow-x-auto focus-visible:outline-2 focus-visible:outline-cyan-300"
          role="region"
          aria-label="Scrollable THz-active mechanism table"
          tabIndex={0}
        >
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead className="sticky top-0 z-20 bg-[#090e13]">
              <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                <th className="sticky left-0 z-30 bg-[#090e13] px-3 py-2 font-normal">
                  Material phase
                </th>
                {mechanismOrder.map((mechanism) => {
                  const meta = mechanismMeta[mechanism];
                  return (
                    <th
                      key={mechanism}
                      className="px-2 py-2 text-center font-normal"
                    >
                      <span className="inline-flex items-center gap-1">
                        <meta.Icon size={11} /> {meta.label}
                      </span>
                    </th>
                  );
                })}
                <th className="px-3 py-2 text-right font-normal">Evidence</th>
              </tr>
            </thead>
            <tbody>
              {selectedMaterials.map((material) => {
                const records = (
                  propertiesByMaterialId.get(material.id) ?? []
                ).filter((record) => record.provenanceStatus === "sourced");
                const thzRecords = records.filter(isThzActiveEvidence);
                return (
                  <tr
                    key={material.id}
                    className="border-b border-white/[0.055] hover:bg-white/[0.018]"
                  >
                    <th className="sticky left-0 z-10 bg-[#0b111d] px-3 py-2.5 font-normal">
                      <button
                        type="button"
                        onClick={() => onShowEvidence(material.id)}
                        className="text-left focus-visible:outline-2 focus-visible:outline-cyan-300"
                      >
                        <span className="block text-xs text-slate-200">
                          {material.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {material.formula} ·{" "}
                          {material.phase ??
                            material.polymorph ??
                            "phase recorded"}
                        </span>
                      </button>
                    </th>
                    {mechanismOrder.map((mechanism) => {
                      const matching = thzRecords.filter(
                        (record) => record.mechanism === mechanism,
                      );
                      const meta = mechanismMeta[mechanism];
                      return (
                        <td key={mechanism} className="px-2 py-2.5 text-center">
                          {matching.length ? (
                            <button
                              type="button"
                              onClick={() => onShowEvidence(material.id)}
                              className="inline-flex items-center gap-1.5 rounded font-mono text-[11px] text-slate-200 focus-visible:outline-2 focus-visible:outline-cyan-300"
                              aria-label={`${material.name}, ${meta.label}: ${matching.map(conciseValue).join("; ")}. Open evidence.`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${meta.mark}`}
                              />{" "}
                              {matching.length}
                            </button>
                          ) : (
                            <span
                              className="text-slate-700"
                              aria-label="Not yet documented"
                            >
                              —
                            </span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onShowEvidence(material.id)}
                        className="font-mono text-[11px] text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                      >
                        {thzRecords.length} THz · {records.length} total →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="frequency-window-heading">
        <div>
          <h3
            id="frequency-window-heading"
            className="font-mono text-[10px] uppercase tracking-widest text-slate-300"
          >
            Measured and calculated THz windows
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            Horizontal position is frequency. Bars show only ranges explicitly
            reported or calculated in the linked source; they are not
            extrapolated to the full material response.
          </p>
        </div>
        {rangedRecords.length ? (
          <div
            className="mt-3 overflow-x-auto rounded-md focus-visible:outline-2 focus-visible:outline-cyan-300"
            role="region"
            aria-label="Scrollable logarithmic THz frequency chart"
            tabIndex={0}
          >
            <div className="min-w-[760px] rounded-md border border-white/[0.08] bg-black/10 p-4">
              <div className="relative ml-[min(18rem,35%)] h-5 border-b border-white/10 font-mono text-[10px] text-slate-400">
                {axisTicks.map((tick) => (
                  <span
                    key={tick}
                    className="absolute -translate-x-1/2"
                    style={{ left: `${frequencyPosition(tick)}%` }}
                  >
                    {tick}
                  </span>
                ))}
                <span className="sr-only">THz axis</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {rangedRecords.map((record) => {
                  const material = materialById.get(record.materialId);
                  const [minimum, maximum] = record.frequencyRangeTHz;
                  const left = Math.max(
                    0,
                    Math.min(100, frequencyPosition(minimum)),
                  );
                  const right = Math.max(
                    left,
                    Math.min(100, frequencyPosition(maximum)),
                  );
                  const width = Math.max(
                    0.8,
                    Math.min(100 - left, right - left),
                  );
                  const mark =
                    mechanismMeta[record.mechanism ?? "polar-lattice"].mark;
                  return (
                    <button
                      key={record.id}
                      type="button"
                      onClick={() => onShowEvidence(record.materialId)}
                      className="grid w-full grid-cols-[minmax(9rem,35%)_1fr] items-center gap-3 rounded px-1 py-1 text-left hover:bg-white/[0.025] focus-visible:outline-2 focus-visible:outline-cyan-300"
                    >
                      <span className="min-w-0 truncate text-[11px] text-slate-300">
                        <span className="text-slate-200">
                          {material?.name ?? record.materialId}
                        </span>{" "}
                        ·{" "}
                        {propertyDefinitionById.get(record.propertyType)
                          ?.label ?? record.propertyType}
                      </span>
                      <span className="relative h-5 border-l border-r border-white/[0.07]">
                        {axisTicks.map((tick) => (
                          <span
                            key={tick}
                            aria-hidden="true"
                            className="absolute inset-y-0 border-l border-white/[0.045]"
                            style={{ left: `${frequencyPosition(tick)}%` }}
                          />
                        ))}
                        <span
                          className={`absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full ${mark}`}
                          style={{ left: `${left}%`, width: `${width}%` }}
                        />
                        <span className="absolute right-1 top-1/2 -translate-y-1/2 bg-slate-950/80 px-1 font-mono text-[10px] text-slate-300">
                          {rangeLabel(record)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 text-right font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Frequency · THz · logarithmic axis
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-3 rounded-md border border-dashed border-white/10 p-5 text-xs text-slate-400">
            No quantitative THz frequency window is currently documented for
            this selection.
          </div>
        )}
      </section>

      <section aria-labelledby="property-ledger-heading">
        <h3
          id="property-ledger-heading"
          className="font-mono text-[10px] uppercase tracking-widest text-slate-300"
        >
          Complete selected-material property ledger
        </h3>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          Every active source-backed record is visible by domain. Empty domains
          stay explicit so an evidence gap cannot be mistaken for a negative
          result.
        </p>
        <div className="mt-3 space-y-3">
          {selectedMaterials.map((material) => {
            const records = propertiesByMaterialId.get(material.id) ?? [];
            return (
              <article
                key={material.id}
                className="rounded-md border border-white/[0.08] bg-black/10"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3">
                  <div>
                    <h4 className="text-sm text-slate-100">
                      {material.name}{" "}
                      <span className="ml-1 font-mono text-[11px] text-slate-400">
                        {material.formula}
                      </span>
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {material.phase ??
                        material.polymorph ??
                        "Phase-specific record"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onShowEvidence(material.id)}
                    className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                  >
                    <BookOpen size={11} /> Trace{" "}
                    {
                      records.filter(
                        (record) => record.provenanceStatus === "sourced",
                      ).length
                    }{" "}
                    sourced records
                  </button>
                </div>
                <div className="grid gap-px bg-white/[0.055] lg:grid-cols-4">
                  {domainOrder.map((domain) => {
                    const domainRecords = records.filter(
                      (record) => domainFor(record) === domain,
                    );
                    const meta = domainMeta[domain];
                    return (
                      <div key={domain} className="min-w-0 bg-[#0b111d] p-3">
                        <div
                          className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider ${meta.accent}`}
                        >
                          <meta.Icon size={10} /> {meta.label}
                        </div>
                        {domainRecords.length ? (
                          <ul className="mt-2 space-y-2">
                            {domainRecords.map((record) => (
                              <li
                                key={record.id}
                                className="text-[11px] leading-4 text-slate-300"
                              >
                                <div className="text-slate-200">
                                  {propertyDefinitionById.get(
                                    record.propertyType,
                                  )?.label ?? record.propertyType}
                                </div>
                                <div>{formatValue(record)}</div>
                                <div className="mt-0.5 font-mono text-[10px] text-emerald-200/80">
                                  {record.measurementBasis?.replaceAll(
                                    "-",
                                    " ",
                                  ) ?? "sourced"}
                                  {record.thzApplicability
                                    ? ` · ${record.thzApplicability.replaceAll("-", " ")}`
                                    : ""}
                                  {record.frequencyRangeTHz
                                    ? ` · ${rangeLabel(record)}`
                                    : ""}
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 text-[11px] leading-4 text-slate-500">
                            Not yet documented.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <details className="rounded-md border border-white/[0.08] bg-black/10">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-slate-400 focus-visible:outline-2 focus-visible:outline-cyan-300">
          <Radio size={12} /> Advanced property discovery filters
        </summary>
        <div className="border-t border-white/[0.07] p-4">
          <PropertyDiscoveryPanel
            materials={materials}
            selectedMaterialIds={selectedMaterialIds}
            filters={filters}
            logic={logic}
            onFiltersChange={onFiltersChange}
            onLogicChange={onLogicChange}
            onAddMaterial={onAddMaterial}
            onSelectAllMatching={onSelectAllMatching}
            showSelectedSummary={false}
          />
        </div>
      </details>
    </div>
  );
}
