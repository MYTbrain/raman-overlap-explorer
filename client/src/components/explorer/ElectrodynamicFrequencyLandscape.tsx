import type { MaterialPhase } from "@/lib/comparisonEngine";
import {
  propertyDefinitionById,
  type PropertyDomain,
  type StructuredElectrodynamicProperty,
} from "@/lib/electrodynamicProperties";

export const CM1_TO_THZ = 0.0299792458;
export const THZ_TO_CM1 = 1 / CM1_TO_THZ;

export type PropertyFrequencyPlacement =
  | "reported-span"
  | "exact-feature"
  | "reference-only"
  | "span-with-reference"
  | "numeric-frequency";

export interface PropertyFrequencyDatum {
  readonly record: StructuredElectrodynamicProperty;
  readonly material: MaterialPhase | undefined;
  readonly propertyLabel: string;
  readonly domain: PropertyDomain;
  readonly domainLabel: string;
  readonly valueLabel: string;
  readonly specimenLabel?: string;
  readonly minimumTHz: number;
  readonly maximumTHz: number;
  readonly referenceTHz?: number;
  readonly placement: PropertyFrequencyPlacement;
}

export interface UnpositionedPropertyFrequencyDatum {
  readonly record: StructuredElectrodynamicProperty;
  readonly material: MaterialPhase | undefined;
  readonly propertyLabel: string;
  readonly domain: PropertyDomain;
  readonly domainLabel: string;
  readonly valueLabel: string;
  readonly specimenLabel?: string;
  readonly reason: "frequency-not-retained" | "invalid-frequency";
}

export interface PropertyFrequencyLandscapeModel {
  readonly positioned: readonly PropertyFrequencyDatum[];
  readonly unpositioned: readonly UnpositionedPropertyFrequencyDatum[];
  readonly axisMinimumTHz: number;
  readonly axisMaximumTHz: number;
  readonly axisTicksTHz: readonly number[];
}

const domainStyle = {
  electronic: {
    label: "Charge transport",
    mark: "bg-cyan-300",
    border: "border-cyan-200",
    text: "text-cyan-200",
  },
  "dielectric-polar": {
    label: "Dielectric & polar",
    mark: "bg-amber-300",
    border: "border-amber-200",
    text: "text-amber-200",
  },
  "magnetic-coupled": {
    label: "Magnetic & coupled",
    mark: "bg-emerald-300",
    border: "border-emerald-200",
    text: "text-emerald-200",
  },
  "optical-phononic": {
    label: "Phononic & optical",
    mark: "bg-orange-300",
    border: "border-orange-200",
    text: "text-orange-200",
  },
} as const satisfies Record<
  PropertyDomain,
  { label: string; mark: string; border: string; text: string }
>;

function finitePositive(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value > 0;
}

function formatNumber(value: number, maximumFractionDigits: number): string {
  return value.toLocaleString("en-US", {
    maximumFractionDigits,
    useGrouping: value >= 1000,
  });
}

export function formatTHz(value: number): string {
  if (value < 0.1) return formatNumber(value, 4);
  if (value < 10) return formatNumber(value, 3);
  if (value < 100) return formatNumber(value, 2);
  return formatNumber(value, 1);
}

export function formatCm1(value: number): string {
  if (value < 10) return formatNumber(value, 3);
  if (value < 100) return formatNumber(value, 2);
  if (value < 1000) return formatNumber(value, 1);
  return formatNumber(value, 0);
}

export function formatPropertyValue(
  record: StructuredElectrodynamicProperty,
): string {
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

function specimenLabel(
  record: StructuredElectrodynamicProperty,
): string | undefined {
  const parts = [record.sampleForm, record.crystalDirection].filter(
    (value): value is string => Boolean(value),
  );
  return parts.length ? parts.join(" · ") : undefined;
}

function propertyDomain(
  record: StructuredElectrodynamicProperty,
): PropertyDomain {
  return (
    propertyDefinitionById.get(record.propertyType)?.domain ??
    "optical-phononic"
  );
}

function lowerNiceLogBound(value: number): number {
  const exponent = Math.floor(Math.log10(value));
  const scale = 10 ** exponent;
  const normalized = value / scale;
  const factor = normalized >= 5 ? 5 : normalized >= 2 ? 2 : 1;
  return factor * scale;
}

function upperNiceLogBound(value: number): number {
  const exponent = Math.floor(Math.log10(value));
  const scale = 10 ** exponent;
  const normalized = value / scale;
  const factor =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return factor * scale;
}

function buildAxisTicks(minimum: number, maximum: number): number[] {
  const ticks = new Set<number>([minimum, maximum]);
  const minimumExponent = Math.floor(Math.log10(minimum)) - 1;
  const maximumExponent = Math.ceil(Math.log10(maximum)) + 1;
  for (
    let exponent = minimumExponent;
    exponent <= maximumExponent;
    exponent += 1
  ) {
    for (const factor of [1, 5]) {
      const tick = factor * 10 ** exponent;
      if (tick >= minimum && tick <= maximum) ticks.add(tick);
    }
  }
  return Array.from(ticks).sort((left, right) => left - right);
}

export function buildPropertyFrequencyLandscape(
  records: readonly StructuredElectrodynamicProperty[],
  materialById: ReadonlyMap<string, MaterialPhase>,
): PropertyFrequencyLandscapeModel {
  const positioned: PropertyFrequencyDatum[] = [];
  const unpositioned: UnpositionedPropertyFrequencyDatum[] = [];

  for (const record of records) {
    const definition = propertyDefinitionById.get(record.propertyType);
    const domain = propertyDomain(record);
    const common = {
      record,
      material: materialById.get(record.materialId),
      propertyLabel:
        definition?.label ?? record.legacyLabel ?? record.propertyType,
      domain,
      domainLabel: domainStyle[domain].label,
      valueLabel: formatPropertyValue(record),
      specimenLabel: specimenLabel(record),
    };

    const suppliedRange = record.frequencyRangeTHz;
    const suppliedReference =
      record.measurementFrequencyHz !== undefined
        ? record.measurementFrequencyHz / 1e12
        : undefined;

    if (
      suppliedRange &&
      (!finitePositive(suppliedRange[0]) ||
        !finitePositive(suppliedRange[1]) ||
        suppliedRange[0] > suppliedRange[1])
    ) {
      unpositioned.push({
        ...common,
        reason: "invalid-frequency",
      });
      continue;
    }
    if (suppliedReference !== undefined && !finitePositive(suppliedReference)) {
      unpositioned.push({
        ...common,
        reason: "invalid-frequency",
      });
      continue;
    }

    let minimumTHz = suppliedRange?.[0];
    let maximumTHz = suppliedRange?.[1];
    let placement: PropertyFrequencyPlacement | undefined;

    if (minimumTHz !== undefined && maximumTHz !== undefined) {
      placement = minimumTHz === maximumTHz ? "exact-feature" : "reported-span";
    } else if (suppliedReference !== undefined) {
      minimumTHz = suppliedReference;
      maximumTHz = suppliedReference;
      placement = "reference-only";
    } else if (
      definition?.canonicalUnit === "THz" &&
      finitePositive(record.numericValue)
    ) {
      minimumTHz = record.numericValue;
      maximumTHz = record.numericValue;
      placement = "numeric-frequency";
    } else if (
      definition?.canonicalUnit === "THz" &&
      finitePositive(record.minimumValue) &&
      finitePositive(record.maximumValue) &&
      record.minimumValue <= record.maximumValue
    ) {
      minimumTHz = record.minimumValue;
      maximumTHz = record.maximumValue;
      placement = minimumTHz === maximumTHz ? "exact-feature" : "reported-span";
    }

    if (
      placement === undefined ||
      minimumTHz === undefined ||
      maximumTHz === undefined
    ) {
      unpositioned.push({
        ...common,
        reason: "frequency-not-retained",
      });
      continue;
    }

    if (suppliedReference !== undefined && suppliedRange) {
      placement =
        suppliedRange[0] === suppliedRange[1]
          ? "exact-feature"
          : "span-with-reference";
    }

    positioned.push({
      ...common,
      minimumTHz,
      maximumTHz,
      referenceTHz: suppliedReference,
      placement,
    });
  }

  const allFrequencies = positioned.flatMap((datum) => [
    datum.minimumTHz,
    datum.maximumTHz,
    ...(datum.referenceTHz !== undefined ? [datum.referenceTHz] : []),
  ]);
  const rawMinimum = allFrequencies.length ? Math.min(...allFrequencies) : 0.1;
  const rawMaximum = allFrequencies.length ? Math.max(...allFrequencies) : 10;
  const paddedMinimum = rawMinimum === rawMaximum ? rawMinimum / 2 : rawMinimum;
  const paddedMaximum = rawMinimum === rawMaximum ? rawMaximum * 2 : rawMaximum;
  const axisMinimumTHz = lowerNiceLogBound(paddedMinimum);
  const axisMaximumTHz = upperNiceLogBound(paddedMaximum);

  return {
    positioned,
    unpositioned,
    axisMinimumTHz,
    axisMaximumTHz,
    axisTicksTHz: buildAxisTicks(axisMinimumTHz, axisMaximumTHz),
  };
}

function frequencySummary(datum: PropertyFrequencyDatum): string {
  const rangeTHz =
    datum.minimumTHz === datum.maximumTHz
      ? `${formatTHz(datum.minimumTHz)} THz`
      : `${formatTHz(datum.minimumTHz)}–${formatTHz(datum.maximumTHz)} THz`;
  const minimumCm1 = datum.minimumTHz * THZ_TO_CM1;
  const maximumCm1 = datum.maximumTHz * THZ_TO_CM1;
  const rangeCm1 =
    minimumCm1 === maximumCm1
      ? `${formatCm1(minimumCm1)} cm⁻¹`
      : `${formatCm1(minimumCm1)}–${formatCm1(maximumCm1)} cm⁻¹`;
  const reference =
    datum.referenceTHz !== undefined
      ? ` · reference ${formatTHz(datum.referenceTHz)} THz / ${formatCm1(
          datum.referenceTHz * THZ_TO_CM1,
        )} cm⁻¹`
      : "";
  return `${rangeTHz} / ${rangeCm1}${reference}`;
}

export function ElectrodynamicFrequencyLandscape({
  records,
  materialById,
  onShowEvidence,
}: {
  records: readonly StructuredElectrodynamicProperty[];
  materialById: ReadonlyMap<string, MaterialPhase>;
  onShowEvidence: (materialId?: string, propertyRecordId?: string) => void;
}) {
  const model = buildPropertyFrequencyLandscape(records, materialById);
  const logMinimum = Math.log10(model.axisMinimumTHz);
  const logSpan =
    Math.log10(model.axisMaximumTHz) - Math.log10(model.axisMinimumTHz);
  const position = (frequencyTHz: number) =>
    ((Math.log10(frequencyTHz) - logMinimum) / logSpan) * 100;

  return (
    <section aria-labelledby="property-frequency-landscape-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3
            id="property-frequency-landscape-heading"
            className="font-mono text-[11px] uppercase tracking-widest text-slate-200"
          >
            Comparable property frequency landscape
          </h3>
          <p className="mt-1 max-w-4xl text-xs leading-5 text-slate-400">
            Each lane retains the table&apos;s actual property value and
            specimen scope. Horizontal position alone encodes frequency; spans
            and reference points are drawn only when the source-backed property
            record supplies them.
          </p>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          {model.positioned.length} positioned · {model.unpositioned.length}{" "}
          without a numeric frequency
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
        <span className="inline-flex items-center gap-2">
          <span className="h-1.5 w-8 rounded-full bg-slate-300" />
          Reported / calculated span
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-slate-950 bg-slate-200" />
          Exact feature
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-2.5 rotate-45 border border-slate-950 bg-white" />
          Reference frequency
        </span>
        {(Object.keys(domainStyle) as PropertyDomain[]).map((domain) => (
          <span key={domain} className="inline-flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${domainStyle[domain].mark}`}
            />
            {domainStyle[domain].label}
          </span>
        ))}
      </div>

      {model.positioned.length ? (
        <div
          className="mt-3 max-h-[46rem] overflow-auto rounded-md border border-white/[0.08] bg-black/10 focus-visible:outline-2 focus-visible:outline-cyan-300"
          role="region"
          aria-label={`Scrollable dual-unit electrodynamic frequency landscape with ${model.positioned.length} positioned property records; upper axis in terahertz and lower axis in reciprocal centimeters`}
          tabIndex={0}
        >
          <div className="min-w-[980px]">
            <div className="sticky top-0 z-30 grid grid-cols-[20rem_minmax(40rem,1fr)] border-b border-white/10 bg-[#090e13]">
              <div className="sticky left-0 z-40 bg-[#090e13] px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Material · property · table value
              </div>
              <div className="relative h-12 px-2 font-mono text-[10px] text-slate-400">
                <span className="absolute left-2 top-1 uppercase tracking-wider text-cyan-200">
                  Frequency · THz · logarithmic
                </span>
                {model.axisTicksTHz.map((tick) => (
                  <span
                    key={tick}
                    className="absolute bottom-1 -translate-x-1/2"
                    style={{ left: `${position(tick)}%` }}
                  >
                    {formatTHz(tick)}
                  </span>
                ))}
              </div>
            </div>

            {model.positioned.map((datum) => {
              const style = domainStyle[datum.domain];
              const isPoint = datum.minimumTHz === datum.maximumTHz;
              const left = position(datum.minimumTHz);
              const right = position(datum.maximumTHz);
              const summary = frequencySummary(datum);
              const materialLabel =
                datum.material?.name ?? datum.record.materialId;
              const accessibleLabel = [
                materialLabel,
                datum.propertyLabel,
                datum.valueLabel,
                datum.specimenLabel,
                summary,
                "Open exact property evidence",
              ]
                .filter(Boolean)
                .join(". ");

              return (
                <button
                  key={datum.record.id}
                  type="button"
                  data-property-record-id={datum.record.id}
                  onClick={() =>
                    onShowEvidence(datum.record.materialId, datum.record.id)
                  }
                  aria-label={accessibleLabel}
                  className="grid w-full grid-cols-[20rem_minmax(40rem,1fr)] border-b border-white/[0.055] text-left hover:bg-white/[0.025] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-300"
                >
                  <span className="sticky left-0 z-20 bg-[#0b111d] px-3 py-2.5">
                    <span className="flex items-start justify-between gap-2">
                      <span className="min-w-0 text-[11px] text-slate-200">
                        <span className="font-medium">{materialLabel}</span>
                        <span className="text-slate-500"> · </span>
                        {datum.propertyLabel}
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[9px] uppercase tracking-wider ${style.text}`}
                      >
                        {datum.domainLabel}
                      </span>
                    </span>
                    <span className="mt-0.5 block font-mono text-[11px] text-slate-100">
                      {datum.valueLabel}
                    </span>
                    {datum.specimenLabel && (
                      <span className="mt-0.5 block truncate text-[10px] text-slate-400">
                        {datum.specimenLabel}
                      </span>
                    )}
                    <span className="mt-1 block font-mono text-[9px] text-slate-500">
                      {summary}
                    </span>
                  </span>

                  <span className="relative min-h-20 px-2">
                    {model.axisTicksTHz.map((tick) => (
                      <span
                        key={tick}
                        aria-hidden="true"
                        className="absolute inset-y-0 border-l border-white/[0.045]"
                        style={{ left: `${position(tick)}%` }}
                      />
                    ))}
                    {isPoint && datum.placement !== "reference-only" ? (
                      <span
                        aria-hidden="true"
                        className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-950 ${style.mark}`}
                        style={{ left: `${left}%` }}
                      />
                    ) : !isPoint ? (
                      <span
                        aria-hidden="true"
                        className={`absolute top-1/2 h-2 -translate-y-1/2 rounded-full border ${style.border} ${style.mark} ${
                          datum.record.measurementBasis === "first-principles"
                            ? "border-dashed bg-opacity-45"
                            : "bg-opacity-75"
                        }`}
                        style={{
                          left: `${left}%`,
                          width: `${Math.max(0.3, right - left)}%`,
                        }}
                      />
                    ) : null}
                    {datum.referenceTHz !== undefined && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-slate-950 bg-white"
                        style={{ left: `${position(datum.referenceTHz)}%` }}
                      />
                    )}
                  </span>
                </button>
              );
            })}

            <div className="sticky bottom-0 z-30 grid grid-cols-[20rem_minmax(40rem,1fr)] border-t border-white/10 bg-[#090e13]">
              <div className="sticky left-0 z-40 bg-[#090e13] px-3 py-2 text-[10px] leading-4 text-slate-400">
                Equivalent wavenumber is a unit conversion only; it does not
                imply that every plotted response is Raman-active.
              </div>
              <div className="relative h-12 px-2 font-mono text-[10px] text-slate-400">
                {model.axisTicksTHz.map((tick) => (
                  <span
                    key={tick}
                    className="absolute top-1 -translate-x-1/2"
                    style={{ left: `${position(tick)}%` }}
                  >
                    {formatCm1(tick * THZ_TO_CM1)}
                  </span>
                ))}
                <span className="absolute bottom-1 left-2 uppercase tracking-wider text-cyan-200">
                  Spectroscopic wavenumber equivalent · cm⁻¹
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-3 rounded-md border border-dashed border-white/10 p-5 text-xs text-slate-400">
          No selected source-backed property has a retained quantitative
          frequency coordinate. The documented values remain listed below and in
          the comparable-values table.
        </div>
      )}

      {model.unpositioned.length > 0 && (
        <div className="mt-3 rounded-md border border-white/[0.08] bg-black/10 p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="font-mono text-[10px] uppercase tracking-widest text-slate-300">
                Documented properties without quantitative frequency placement
              </h4>
              <p className="mt-1 max-w-4xl text-[11px] leading-5 text-slate-400">
                These values remain source-backed. No point is invented when the
                property record does not retain a numeric window or reference
                frequency.
              </p>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              {model.unpositioned.length} records
            </span>
          </div>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {model.unpositioned.map((datum) => {
              const materialLabel =
                datum.material?.name ?? datum.record.materialId;
              return (
                <button
                  key={datum.record.id}
                  type="button"
                  data-property-record-id={datum.record.id}
                  onClick={() =>
                    onShowEvidence(datum.record.materialId, datum.record.id)
                  }
                  className="rounded border border-white/[0.07] bg-white/[0.018] px-3 py-2 text-left hover:bg-white/[0.035] focus-visible:outline-2 focus-visible:outline-cyan-300"
                  aria-label={`${materialLabel}. ${datum.propertyLabel}. ${datum.valueLabel}. No quantitative frequency retained. Open exact property evidence.`}
                >
                  <span className="block text-[11px] text-slate-200">
                    {materialLabel} <span className="text-slate-500">·</span>{" "}
                    {datum.propertyLabel}
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] text-slate-100">
                    {datum.valueLabel}
                  </span>
                  <span className="mt-1 block text-[10px] text-slate-400">
                    {datum.specimenLabel ? `${datum.specimenLabel} · ` : ""}
                    {datum.reason === "invalid-frequency"
                      ? "Invalid numeric frequency metadata"
                      : "Frequency not retained in property record"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
