import {
  type ElectrodynamicProperty,
  type PropertyFilter,
  type PropertyFilterLogic,
} from "./comparisonEngine";
import { biMgMaterialIdByName } from "./biMgPreset";
import { electroProperties, modeInsights } from "./electroData";
import { curatedElectrodynamicProperties } from "./thzEvidence";

export type PropertyDomain =
  | "electronic"
  | "dielectric-polar"
  | "magnetic-coupled"
  | "optical-phononic";

export type PropertyValueKind = "numeric" | "boolean" | "categorical";

export type ElectrodynamicMechanism =
  | "polar-lattice"
  | "dielectric"
  | "charge-transport"
  | "magnetic"
  | "coupled-excitation"
  | "nonlinear-optical";

export type MeasurementBasis =
  | "direct-measurement"
  | "measurement-derived"
  | "first-principles"
  | "curated-reference"
  | "legacy-description";

export type ThzApplicability =
  | "direct-thz"
  | "far-infrared"
  | "adjacent-frequency"
  | "general-electrodynamic";

export interface PropertyDefinition {
  readonly id: string;
  readonly label: string;
  readonly domain: PropertyDomain;
  readonly valueKinds: readonly PropertyValueKind[];
  readonly canonicalUnit?: string;
  readonly unitAliases?: readonly string[];
  readonly categoricalOptions?: readonly string[];
}

export interface StructuredElectrodynamicProperty
  extends ElectrodynamicProperty {
  readonly categoricalValue?: string;
  readonly significance: string;
  readonly provenanceStatus: "sourced" | "legacy-source-gap";
  readonly mechanism?: ElectrodynamicMechanism;
  readonly measurementBasis?: MeasurementBasis;
  readonly thzApplicability?: ThzApplicability;
  readonly method?: string;
  readonly frequencyRangeTHz?: readonly [
    minimumTHz: number,
    maximumTHz: number,
  ];
  readonly temperatureRangeK?: readonly [minimumK: number, maximumK: number];
  readonly sampleForm?: string;
  readonly conditionsNote?: string;
  readonly legacyLabel?: string;
  readonly legacyValueText?: string;
  readonly legacyContext?: "descriptive-card" | "mode-insight";
  readonly modeRangeCm1?: readonly [minimumCm1: number, maximumCm1: number];
  readonly severity?: "high" | "medium" | "low";
}

export interface PropertyFilterResult {
  readonly matchingMaterialIds: readonly string[];
  readonly visibleResultCount: number;
  readonly activeFilters: readonly PropertyFilter[];
  readonly hasActiveFilters: boolean;
  readonly isZeroResult: boolean;
}

export const propertyDefinitions = [
  {
    id: "far-infrared-active-phonon",
    label: "Far-infrared active phonon",
    domain: "optical-phononic",
    valueKinds: ["boolean"],
  },
  {
    id: "transverse-optical-phonon",
    label: "Transverse optical phonon",
    domain: "optical-phononic",
    valueKinds: ["numeric"],
    canonicalUnit: "THz",
    unitAliases: ["terahertz"],
  },
  {
    id: "longitudinal-optical-phonon",
    label: "Longitudinal optical phonon",
    domain: "optical-phononic",
    valueKinds: ["numeric"],
    canonicalUnit: "THz",
    unitAliases: ["terahertz"],
  },
  {
    id: "reststrahlen-band",
    label: "Reststrahlen band",
    domain: "optical-phononic",
    valueKinds: ["numeric", "categorical"],
    canonicalUnit: "THz",
    unitAliases: ["terahertz"],
    categoricalOptions: ["Documented", "Predicted"],
  },
  {
    id: "phonon-polariton",
    label: "Phonon-polariton response",
    domain: "optical-phononic",
    valueKinds: ["boolean", "categorical"],
    categoricalOptions: ["Bulk", "Surface", "Hyperbolic"],
  },
  {
    id: "terahertz-permittivity",
    label: "THz relative permittivity",
    domain: "dielectric-polar",
    valueKinds: ["numeric", "categorical"],
    canonicalUnit: "1",
    unitAliases: ["dimensionless", "relative"],
    categoricalOptions: ["Dispersive", "Anisotropic"],
  },
  {
    id: "terahertz-dielectric-loss",
    label: "THz dielectric loss",
    domain: "dielectric-polar",
    valueKinds: ["numeric", "categorical"],
    canonicalUnit: "1",
    unitAliases: ["dimensionless", "tan delta"],
    categoricalOptions: ["Low", "Moderate", "High", "Dispersive"],
  },
  {
    id: "terahertz-conductivity",
    label: "THz conductivity",
    domain: "electronic",
    valueKinds: ["numeric", "categorical"],
    canonicalUnit: "S/m",
    unitAliases: ["siemens/m", "siemens per meter"],
    categoricalOptions: ["Drude", "Non-Drude", "Photoinduced"],
  },
  {
    id: "free-carrier-response",
    label: "Free-carrier THz response",
    domain: "electronic",
    valueKinds: ["boolean", "categorical"],
    categoricalOptions: ["Drude", "Drude-Smith", "Anisotropic"],
  },
  {
    id: "magnetic-resonance",
    label: "Magnetic resonance",
    domain: "magnetic-coupled",
    valueKinds: ["numeric", "categorical"],
    canonicalUnit: "THz",
    unitAliases: ["terahertz"],
    categoricalOptions: ["Antiferromagnetic", "Ferrimagnetic", "Spin-wave"],
  },
  {
    id: "magnon",
    label: "Magnon excitation",
    domain: "magnetic-coupled",
    valueKinds: ["boolean", "categorical"],
    categoricalOptions: ["Electric-dipole active", "Magnetic-dipole active"],
  },
  {
    id: "electromagnon",
    label: "Electromagnon",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "ferroelectric-soft-mode",
    label: "Ferroelectric soft mode",
    domain: "dielectric-polar",
    valueKinds: ["boolean", "numeric"],
    canonicalUnit: "THz",
    unitAliases: ["terahertz"],
  },
  {
    id: "spin-phonon-coupling",
    label: "Spin-phonon coupling",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "terahertz-generation-detection",
    label: "THz generation or detection",
    domain: "optical-phononic",
    valueKinds: ["categorical"],
    categoricalOptions: ["Generation", "Detection", "Generation and detection"],
  },
  {
    id: "electrical-class",
    label: "Electrical class",
    domain: "electronic",
    valueKinds: ["categorical"],
    categoricalOptions: [
      "Conductor",
      "Semiconductor",
      "Insulator",
      "Semimetal",
    ],
  },
  {
    id: "band-gap",
    label: "Band gap",
    domain: "electronic",
    valueKinds: ["numeric"],
    canonicalUnit: "eV",
    unitAliases: ["electronvolt", "electronvolts"],
  },
  {
    id: "gap-type",
    label: "Direct or indirect gap",
    domain: "electronic",
    valueKinds: ["categorical"],
    categoricalOptions: ["Direct", "Indirect"],
  },
  {
    id: "carrier-type",
    label: "Carrier type",
    domain: "electronic",
    valueKinds: ["categorical"],
    categoricalOptions: ["p-type", "n-type", "intrinsic", "mixed"],
  },
  {
    id: "conductivity",
    label: "Conductivity",
    domain: "electronic",
    valueKinds: ["numeric"],
    canonicalUnit: "S/m",
    unitAliases: ["siemens/m", "siemens per meter"],
  },
  {
    id: "resistivity",
    label: "Resistivity",
    domain: "electronic",
    valueKinds: ["numeric"],
    canonicalUnit: "ohm·m",
    unitAliases: ["ohm*m", "ohm m", "Ω·m", "Ω m"],
  },
  {
    id: "carrier-mobility",
    label: "Carrier mobility",
    domain: "electronic",
    valueKinds: ["numeric"],
    canonicalUnit: "cm²/(V·s)",
    unitAliases: ["cm^2/(v*s)", "cm2/vs", "cm²/vs"],
  },
  {
    id: "relative-permittivity",
    label: "Relative permittivity",
    domain: "dielectric-polar",
    valueKinds: ["numeric"],
    canonicalUnit: "1",
    unitAliases: ["dimensionless", "relative"],
  },
  {
    id: "dielectric-loss",
    label: "Dielectric loss",
    domain: "dielectric-polar",
    valueKinds: ["numeric", "categorical"],
    canonicalUnit: "1",
    unitAliases: ["dimensionless", "tan delta", "tanδ"],
    categoricalOptions: ["Low", "Moderate", "High"],
  },
  {
    id: "ferroelectric",
    label: "Ferroelectric",
    domain: "dielectric-polar",
    valueKinds: ["boolean"],
  },
  {
    id: "piezoelectric",
    label: "Piezoelectric",
    domain: "dielectric-polar",
    valueKinds: ["boolean"],
  },
  {
    id: "pyroelectric",
    label: "Pyroelectric",
    domain: "dielectric-polar",
    valueKinds: ["boolean"],
  },
  {
    id: "ionic-conductor",
    label: "Ionic conductor",
    domain: "dielectric-polar",
    valueKinds: ["boolean"],
  },
  {
    id: "structure-polarity",
    label: "Polar or nonpolar structure",
    domain: "dielectric-polar",
    valueKinds: ["categorical"],
    categoricalOptions: ["Polar", "Nonpolar"],
  },
  {
    id: "diamagnetic",
    label: "Diamagnetic",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "paramagnetic",
    label: "Paramagnetic",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "ferromagnetic",
    label: "Ferromagnetic",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "ferrimagnetic",
    label: "Ferrimagnetic",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "antiferromagnetic",
    label: "Antiferromagnetic",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "multiferroic",
    label: "Multiferroic",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "magnetoelectric-coupling",
    label: "Magnetoelectric coupling",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "magnon-phonon-coupling",
    label: "Magnon–phonon coupling",
    domain: "magnetic-coupled",
    valueKinds: ["boolean"],
  },
  {
    id: "refractive-index",
    label: "Refractive index",
    domain: "optical-phononic",
    valueKinds: ["numeric"],
    canonicalUnit: "1",
    unitAliases: ["dimensionless"],
  },
  {
    id: "optical-absorption",
    label: "Optical absorption",
    domain: "optical-phononic",
    valueKinds: ["numeric"],
    canonicalUnit: "cm⁻¹",
    unitAliases: ["1/cm", "cm^-1"],
  },
  {
    id: "photoconductive",
    label: "Photoconductive",
    domain: "optical-phononic",
    valueKinds: ["boolean"],
  },
  {
    id: "photocatalytic",
    label: "Photocatalytic",
    domain: "optical-phononic",
    valueKinds: ["boolean"],
  },
  {
    id: "electron-phonon-coupling",
    label: "Electron–phonon coupling",
    domain: "optical-phononic",
    valueKinds: ["boolean"],
  },
  {
    id: "polaron-formation",
    label: "Polaron formation",
    domain: "optical-phononic",
    valueKinds: ["boolean"],
  },
  {
    id: "surface-phonon-polariton-support",
    label: "Surface phonon-polariton support",
    domain: "optical-phononic",
    valueKinds: ["boolean"],
  },
  {
    id: "topological-classification",
    label: "Topological classification",
    domain: "optical-phononic",
    valueKinds: ["categorical"],
    categoricalOptions: [
      "Topological insulator",
      "Protected surface states",
      "Candidate",
    ],
  },
] as const satisfies readonly PropertyDefinition[];

export const propertyDefinitionById = new Map<string, PropertyDefinition>(
  propertyDefinitions.map((definition) => [definition.id, definition]),
);

type StructuredValue = Pick<
  StructuredElectrodynamicProperty,
  "booleanValue" | "categoricalValue"
>;

interface SafeLegacyMapping extends StructuredValue {
  readonly propertyType: string;
  readonly suffix: string;
}

function slug(value: string): string {
  return (
    value
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "description"
  );
}

function safeCardMappings(
  property: string,
  value: string,
  significance: string,
): SafeLegacyMapping[] {
  if (
    property === "Multiferroic Order" &&
    value.includes("Ferroelectric + Magnetic")
  ) {
    return [
      {
        propertyType: "multiferroic",
        booleanValue: true,
        suffix: "multiferroic",
      },
      {
        propertyType: "ferroelectric",
        booleanValue: true,
        suffix: "ferroelectric",
      },
    ];
  }

  if (
    (property === "Band Gap" || property === "Optical Band Gap") &&
    value.toLowerCase().includes("direct")
  ) {
    return [
      {
        propertyType: "gap-type",
        categoricalValue: "Direct",
        suffix: "direct-gap",
      },
    ];
  }

  if (
    property === "Band Gap" &&
    (value.toLowerCase().includes("semimetallic") ||
      significance.toLowerCase().includes("semimetallic"))
  ) {
    return [
      {
        propertyType: "electrical-class",
        categoricalValue: "Semimetal",
        suffix: "semimetal",
      },
    ];
  }

  if (
    (property === "Band Gap" &&
      significance.toLowerCase().includes("electrical insulator")) ||
    (property === "Electrical Properties" &&
      value.toLowerCase().includes("insulator")) ||
    property === "Electrical Insulation"
  ) {
    return [
      {
        propertyType: "electrical-class",
        categoricalValue: "Insulator",
        suffix: "insulator",
      },
    ];
  }

  if (property === "Dielectric Loss" && value.toLowerCase().includes("low")) {
    return [
      {
        propertyType: "dielectric-loss",
        categoricalValue: "Low",
        suffix: "low-loss",
      },
    ];
  }

  if (
    property === "Topological Properties" &&
    value.toLowerCase().includes("topological insulator")
  ) {
    return [
      {
        propertyType: "topological-classification",
        categoricalValue: "Topological insulator",
        suffix: "topological-insulator",
      },
    ];
  }

  if (property === "Topological Surface States" && value === "Protected") {
    return [
      {
        propertyType: "topological-classification",
        categoricalValue: "Protected surface states",
        suffix: "protected-surface-states",
      },
    ];
  }

  if (
    property === "Topological Surface States" &&
    significance.toLowerCase().includes("candidate")
  ) {
    return [
      {
        propertyType: "topological-classification",
        categoricalValue: "Candidate",
        suffix: "candidate",
      },
    ];
  }

  return [];
}

const insightPropertyTypeByPhenomenon = new Map<string, string>([
  ["Magnon-phonon coupling", "magnon-phonon-coupling"],
  ["Electron-phonon coupling", "electron-phonon-coupling"],
  ["Polaron formation onset", "polaron-formation"],
  ["Surface phonon polaritons", "surface-phonon-polariton-support"],
]);

function buildLegacyStructuredProperties(): StructuredElectrodynamicProperty[] {
  const records: StructuredElectrodynamicProperty[] = [];

  for (const [materialName, cards] of Object.entries(electroProperties)) {
    const materialId = biMgMaterialIdByName.get(materialName);
    if (!materialId) continue;

    cards.forEach((card, cardIndex) => {
      const mappings = safeCardMappings(
        card.property,
        card.value,
        card.significance,
      );

      records.push({
        id: `${materialId}:legacy-card:${cardIndex + 1}`,
        materialId,
        propertyType: `legacy:${slug(card.property)}`,
        textValue: card.value,
        evidenceType: "review",
        significance: card.significance,
        provenanceStatus: "legacy-source-gap",
        legacyLabel: card.property,
        legacyValueText: card.value,
        legacyContext: "descriptive-card",
      });

      mappings.forEach((mapping) => {
        records.push({
          id: `${materialId}:legacy-card:${cardIndex + 1}:${mapping.suffix}`,
          materialId,
          propertyType: mapping.propertyType,
          booleanValue: mapping.booleanValue,
          categoricalValue: mapping.categoricalValue,
          textValue: card.value,
          evidenceType: "review",
          significance: card.significance,
          provenanceStatus: "legacy-source-gap",
          legacyLabel: card.property,
          legacyValueText: card.value,
          legacyContext: "descriptive-card",
        });
      });
    });
  }

  for (const [materialName, insights] of Object.entries(modeInsights)) {
    const materialId = biMgMaterialIdByName.get(materialName);
    if (!materialId) continue;

    insights.forEach((insight, insightIndex) => {
      const propertyType =
        insightPropertyTypeByPhenomenon.get(insight.phenomenon) ??
        `legacy-mode:${slug(insight.phenomenon)}`;

      records.push({
        id: `${materialId}:legacy-insight:${insightIndex + 1}:${slug(
          insight.phenomenon,
        )}`,
        materialId,
        propertyType,
        booleanValue: true,
        textValue: insight.phenomenon,
        evidenceType: "review",
        significance: insight.detail,
        provenanceStatus: "legacy-source-gap",
        legacyLabel: insight.phenomenon,
        legacyValueText: insight.detail,
        legacyContext: "mode-insight",
        modeRangeCm1: insight.freqRange,
        severity: insight.severity,
      });
    });
  }

  return records;
}

/**
 * Preserved only as an auditable migration layer. These descriptions are not
 * part of the active modelling registry because their original cards did not
 * retain property-level sources or measurement conditions.
 */
export const legacyElectrodynamicProperties = buildLegacyStructuredProperties();

/**
 * The active registry is deliberately fail-closed: only records with a
 * traceable source and explicit evidence basis participate in filtering,
 * annotations, exports, and the electrodynamic dashboard.
 */
export const structuredElectrodynamicProperties =
  curatedElectrodynamicProperties;

export const propertiesByMaterialId = new Map<
  string,
  readonly StructuredElectrodynamicProperty[]
>();

for (const record of structuredElectrodynamicProperties) {
  const materialRecords = propertiesByMaterialId.get(record.materialId) ?? [];
  propertiesByMaterialId.set(record.materialId, [...materialRecords, record]);
}

function normalizedText(value: string): string {
  return value.trim().toLocaleLowerCase("en-US");
}

function canonicalUnitFor(propertyType: string, unit: string): string {
  const normalizedUnit = normalizedText(unit)
    .replaceAll(" ", "")
    .replaceAll("Ω", "ohm")
    .replaceAll("·", "*")
    .replaceAll("²", "^2")
    .replaceAll("⁻¹", "^-1");
  const definition = propertyDefinitionById.get(propertyType);
  if (!definition) return normalizedUnit;

  const candidates = [
    definition.canonicalUnit,
    ...(definition.unitAliases ?? []),
  ].filter((candidate): candidate is string => Boolean(candidate));

  for (const candidate of candidates) {
    const normalizedCandidate = normalizedText(candidate)
      .replaceAll(" ", "")
      .replaceAll("Ω", "ohm")
      .replaceAll("·", "*")
      .replaceAll("²", "^2")
      .replaceAll("⁻¹", "^-1");
    if (normalizedUnit === normalizedCandidate) {
      return normalizedText(definition.canonicalUnit ?? candidate);
    }
  }

  return normalizedUnit;
}

export function arePropertyUnitsCompatible(
  propertyType: string,
  leftUnit: string | undefined,
  rightUnit: string | undefined,
): boolean {
  if (!leftUnit || !rightUnit) return leftUnit === rightUnit;
  return (
    canonicalUnitFor(propertyType, leftUnit) ===
    canonicalUnitFor(propertyType, rightUnit)
  );
}

export function getActivePropertyFilters(
  filters: readonly PropertyFilter[],
): PropertyFilter[] {
  return filters.filter((filter) => {
    if (filter.kind === "boolean") return true;
    if (filter.kind === "categorical") {
      return filter.values.some((value) => value.trim().length > 0);
    }
    return (
      Number.isFinite(filter.minimumValue) ||
      Number.isFinite(filter.maximumValue)
    );
  });
}

function numericBounds(
  property: StructuredElectrodynamicProperty,
): readonly [number, number] | undefined {
  if (Number.isFinite(property.numericValue)) {
    return [property.numericValue as number, property.numericValue as number];
  }

  const minimum = property.minimumValue;
  const maximum = property.maximumValue;
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum)) return undefined;

  const lower = minimum as number;
  const upper = maximum as number;
  if (lower > upper) return undefined;
  return [lower, upper];
}

export function matchesPropertyFilter(
  property: StructuredElectrodynamicProperty,
  filter: PropertyFilter,
): boolean {
  if (property.propertyType !== filter.propertyType) return false;

  if (filter.kind === "boolean") {
    return property.booleanValue === filter.value;
  }

  if (filter.kind === "categorical") {
    if (!property.categoricalValue) return false;
    const allowedValues = new Set(
      filter.values
        .filter((value) => value.trim().length > 0)
        .map(normalizedText),
    );
    return allowedValues.has(normalizedText(property.categoricalValue));
  }

  if (
    filter.unit &&
    !arePropertyUnitsCompatible(
      property.propertyType,
      property.unit,
      filter.unit,
    )
  ) {
    return false;
  }

  const requestedMinimum = Number.isFinite(filter.minimumValue)
    ? (filter.minimumValue as number)
    : Number.NEGATIVE_INFINITY;
  const requestedMaximum = Number.isFinite(filter.maximumValue)
    ? (filter.maximumValue as number)
    : Number.POSITIVE_INFINITY;
  if (requestedMinimum > requestedMaximum) return false;

  const hasMinimum = Number.isFinite(property.minimumValue);
  const hasMaximum = Number.isFinite(property.maximumValue);
  if (!Number.isFinite(property.numericValue) && hasMinimum !== hasMaximum) {
    if (hasMinimum) {
      return (
        Number.isFinite(filter.minimumValue) &&
        !Number.isFinite(filter.maximumValue) &&
        (property.minimumValue as number) >= requestedMinimum
      );
    }
    return (
      Number.isFinite(filter.maximumValue) &&
      !Number.isFinite(filter.minimumValue) &&
      (property.maximumValue as number) <= requestedMaximum
    );
  }

  const bounds = numericBounds(property);
  if (!bounds) return false;

  return bounds[1] >= requestedMinimum && bounds[0] <= requestedMaximum;
}

function stableUnique(values: readonly string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export function filterMaterialIdsByProperties(
  materialIds: readonly string[],
  properties: readonly StructuredElectrodynamicProperty[],
  filters: readonly PropertyFilter[],
  logic: PropertyFilterLogic,
): string[] {
  const uniqueMaterialIds = stableUnique(materialIds);
  const activeFilters = getActivePropertyFilters(filters);
  if (activeFilters.length === 0) return uniqueMaterialIds;

  const recordsByMaterial = new Map<
    string,
    StructuredElectrodynamicProperty[]
  >();
  for (const property of properties) {
    const materialRecords = recordsByMaterial.get(property.materialId) ?? [];
    materialRecords.push(property);
    recordsByMaterial.set(property.materialId, materialRecords);
  }

  return uniqueMaterialIds.filter((materialId) => {
    const materialRecords = recordsByMaterial.get(materialId) ?? [];
    const filterMatches = activeFilters.map((filter) =>
      materialRecords.some((property) =>
        matchesPropertyFilter(property, filter),
      ),
    );
    return logic === "all"
      ? filterMatches.every(Boolean)
      : filterMatches.some(Boolean);
  });
}

export function getVisibleMatchingMaterialIds(
  materialIds: readonly string[],
  properties: readonly StructuredElectrodynamicProperty[],
  filters: readonly PropertyFilter[],
  logic: PropertyFilterLogic,
): string[] {
  return filterMaterialIdsByProperties(materialIds, properties, filters, logic);
}

export function buildPropertyFilterResult(
  materialIds: readonly string[],
  properties: readonly StructuredElectrodynamicProperty[],
  filters: readonly PropertyFilter[],
  logic: PropertyFilterLogic,
): PropertyFilterResult {
  const activeFilters = getActivePropertyFilters(filters);
  const matchingMaterialIds = filterMaterialIdsByProperties(
    materialIds,
    properties,
    activeFilters,
    logic,
  );
  return {
    matchingMaterialIds,
    visibleResultCount: matchingMaterialIds.length,
    activeFilters,
    hasActiveFilters: activeFilters.length > 0,
    isZeroResult: activeFilters.length > 0 && matchingMaterialIds.length === 0,
  };
}

export function selectAllMatchingMaterialIds(
  selectedMaterialIds: readonly string[],
  matchingMaterialIds: readonly string[],
): string[] {
  return stableUnique([...selectedMaterialIds, ...matchingMaterialIds]);
}

export function addMatchingMaterialId(
  selectedMaterialIds: readonly string[],
  materialId: string,
  matchingMaterialIds: readonly string[],
): string[] {
  if (!matchingMaterialIds.includes(materialId)) {
    return stableUnique(selectedMaterialIds);
  }
  return stableUnique([...selectedMaterialIds, materialId]);
}

export function clearPropertyFilters(): PropertyFilter[] {
  return [];
}
