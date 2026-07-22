import { describe, expect, it } from "vitest";
import type { PropertyFilter } from "./comparisonEngine";
import {
  addMatchingMaterialId,
  arePropertyUnitsCompatible,
  buildPropertyFilterResult,
  clearPropertyFilters,
  filterMaterialIdsByProperties,
  getActivePropertyFilters,
  getVisibleMatchingMaterialIds,
  matchesPropertyFilter,
  propertyDefinitionById,
  propertyDefinitions,
  propertiesByMaterialId,
  selectAllMatchingMaterialIds,
  structuredElectrodynamicProperties,
  type PropertyDomain,
  type StructuredElectrodynamicProperty,
} from "./electrodynamicProperties";
import { biMgMaterialIdByName } from "./biMgPreset";
import { modeInsights } from "./electroData";

const materialIds = ["material-a", "material-b", "material-c", "material-d"];

function property(
  materialId: string,
  propertyType: string,
  values: Partial<StructuredElectrodynamicProperty>,
): StructuredElectrodynamicProperty {
  return {
    id: `${materialId}:${propertyType}`,
    materialId,
    propertyType,
    evidenceType: "experimental",
    significance: "Test fixture",
    provenanceStatus: "sourced",
    sourceId: "test-source",
    ...values,
  };
}

const fixtureProperties: StructuredElectrodynamicProperty[] = [
  property("material-a", "electrical-class", {
    categoricalValue: "Semiconductor",
  }),
  property("material-a", "band-gap", { numericValue: 2.1, unit: "eV" }),
  property("material-a", "ferroelectric", { booleanValue: true }),
  property("material-a", "relative-permittivity", {
    minimumValue: 11,
    maximumValue: 13,
    unit: "1",
  }),
  property("material-b", "electrical-class", {
    categoricalValue: "Semiconductor",
  }),
  property("material-b", "band-gap", {
    minimumValue: 0.2,
    maximumValue: 0.4,
    unit: "electronvolts",
  }),
  property("material-b", "ferroelectric", { booleanValue: false }),
  property("material-b", "relative-permittivity", {
    numericValue: 15,
    unit: "dimensionless",
  }),
  property("material-c", "electrical-class", {
    categoricalValue: "Insulator",
  }),
  property("material-c", "ferroelectric", { booleanValue: false }),
];

const semiconductorFilter: PropertyFilter = {
  kind: "categorical",
  propertyType: "electrical-class",
  values: ["Semiconductor"],
};
const visibleGapFilter: PropertyFilter = {
  kind: "numeric",
  propertyType: "band-gap",
  minimumValue: 1.5,
  maximumValue: 3,
  unit: "eV",
};
const ferroelectricFilter: PropertyFilter = {
  kind: "boolean",
  propertyType: "ferroelectric",
  value: true,
};
const permittivityFilter: PropertyFilter = {
  kind: "numeric",
  propertyType: "relative-permittivity",
  minimumValue: 10,
  unit: "1",
};

describe("electrodynamic property registry", () => {
  it("covers every required property domain with unique filter definitions", () => {
    const expectedIds = [
      "electrical-class",
      "band-gap",
      "gap-type",
      "carrier-type",
      "conductivity",
      "resistivity",
      "carrier-mobility",
      "relative-permittivity",
      "dielectric-loss",
      "ferroelectric",
      "piezoelectric",
      "pyroelectric",
      "ionic-conductor",
      "structure-polarity",
      "diamagnetic",
      "paramagnetic",
      "ferromagnetic",
      "ferrimagnetic",
      "antiferromagnetic",
      "multiferroic",
      "magnetoelectric-coupling",
      "magnon-phonon-coupling",
      "refractive-index",
      "optical-absorption",
      "photoconductive",
      "photocatalytic",
      "electron-phonon-coupling",
      "polaron-formation",
      "surface-phonon-polariton-support",
      "topological-classification",
    ];
    const expectedDomains: PropertyDomain[] = [
      "electronic",
      "dielectric-polar",
      "magnetic-coupled",
      "optical-phononic",
    ];

    expect(propertyDefinitions.map(({ id }) => id)).toEqual(expectedIds);
    expect(new Set(propertyDefinitions.map(({ id }) => id)).size).toBe(
      propertyDefinitions.length,
    );
    expect(new Set(propertyDefinitions.map(({ domain }) => domain))).toEqual(
      new Set(expectedDomains),
    );
    expect(propertyDefinitionById.get("band-gap")?.canonicalUnit).toBe("eV");
  });

  it("preserves legacy descriptions without promoting unsourced numbers", () => {
    expect(structuredElectrodynamicProperties.length).toBeGreaterThan(50);
    expect(
      structuredElectrodynamicProperties.every(
        (record) =>
          record.provenanceStatus === "legacy-source-gap" &&
          record.sourceId === undefined &&
          record.significance.length > 0,
      ),
    ).toBe(true);
    expect(
      structuredElectrodynamicProperties.some(
        (record) =>
          record.numericValue !== undefined ||
          record.minimumValue !== undefined ||
          record.maximumValue !== undefined,
      ),
    ).toBe(false);
    expect(propertiesByMaterialId.size).toBe(15);
  });

  it("only creates categorical and boolean facts stated by legacy text", () => {
    const biFeO3 = biMgMaterialIdByName.get("BiFeO₃");
    const biVO4 = biMgMaterialIdByName.get("BiVO₄");
    const mgO = biMgMaterialIdByName.get("MgO");
    expect(biFeO3).toBeDefined();
    expect(biVO4).toBeDefined();
    expect(mgO).toBeDefined();

    expect(
      propertiesByMaterialId
        .get(biFeO3 as string)
        ?.some(
          (record) =>
            record.propertyType === "multiferroic" &&
            record.booleanValue === true,
        ),
    ).toBe(true);
    expect(
      propertiesByMaterialId
        .get(biVO4 as string)
        ?.some(
          (record) =>
            record.propertyType === "gap-type" &&
            record.categoricalValue === "Direct",
        ),
    ).toBe(true);
    expect(
      propertiesByMaterialId
        .get(biVO4 as string)
        ?.some(
          (record) =>
            record.propertyType === "polaron-formation" &&
            record.booleanValue === true,
        ),
    ).toBe(true);
    expect(
      propertiesByMaterialId
        .get(mgO as string)
        ?.some(
          (record) =>
            record.propertyType === "electrical-class" &&
            record.categoricalValue === "Insulator",
        ),
    ).toBe(true);
  });

  it("retains every frequency-specific legacy insight with its range and severity", () => {
    const expectedInsightCount = Object.values(modeInsights).flat().length;
    const retainedInsights = structuredElectrodynamicProperties.filter(
      ({ legacyContext }) => legacyContext === "mode-insight",
    );

    expect(retainedInsights).toHaveLength(expectedInsightCount);
    expect(
      retainedInsights.every(
        ({ modeRangeCm1, severity }) =>
          modeRangeCm1 !== undefined &&
          modeRangeCm1[0] <= modeRangeCm1[1] &&
          severity !== undefined,
      ),
    ).toBe(true);
  });
});

describe("electrodynamic property filter engine", () => {
  it("applies match-all logic across categorical, numeric, and boolean facts", () => {
    expect(
      filterMaterialIdsByProperties(
        materialIds,
        fixtureProperties,
        [
          semiconductorFilter,
          visibleGapFilter,
          ferroelectricFilter,
          permittivityFilter,
        ],
        "all",
      ),
    ).toEqual(["material-a"]);
  });

  it("applies match-any logic and retains source material order", () => {
    expect(
      filterMaterialIdsByProperties(
        ["material-d", "material-c", "material-b", "material-a", "material-b"],
        fixtureProperties,
        [visibleGapFilter, ferroelectricFilter],
        "any",
      ),
    ).toEqual(["material-a"]);
    expect(
      filterMaterialIdsByProperties(
        materialIds,
        fixtureProperties,
        [semiconductorFilter, { ...ferroelectricFilter, value: false }],
        "any",
      ),
    ).toEqual(["material-a", "material-b", "material-c"]);
  });

  it("uses inclusive interval overlap at numeric boundaries", () => {
    const boundaryFilter: PropertyFilter = {
      kind: "numeric",
      propertyType: "band-gap",
      minimumValue: 0.4,
      maximumValue: 0.4,
      unit: "eV",
    };
    expect(
      filterMaterialIdsByProperties(
        materialIds,
        fixtureProperties,
        [boundaryFilter],
        "all",
      ),
    ).toEqual(["material-b"]);
    expect(
      filterMaterialIdsByProperties(
        materialIds,
        fixtureProperties,
        [{ ...boundaryFilter, minimumValue: 0.4001, maximumValue: 2.0999 }],
        "all",
      ),
    ).toEqual([]);
  });

  it("accepts registered unit aliases and rejects incompatible units", () => {
    expect(arePropertyUnitsCompatible("band-gap", "eV", "electronvolt")).toBe(
      true,
    );
    expect(
      arePropertyUnitsCompatible("relative-permittivity", "1", "dimensionless"),
    ).toBe(true);
    expect(arePropertyUnitsCompatible("band-gap", "eV", "S/m")).toBe(false);
    expect(
      matchesPropertyFilter(fixtureProperties[1], {
        ...visibleGapFilter,
        unit: "S/m",
      }),
    ).toBe(false);
  });

  it("does not match absent properties in either value mode", () => {
    expect(
      filterMaterialIdsByProperties(
        materialIds,
        fixtureProperties,
        [visibleGapFilter],
        "all",
      ),
    ).toEqual(["material-a"]);
    expect(
      filterMaterialIdsByProperties(
        ["material-d"],
        fixtureProperties,
        [visibleGapFilter],
        "any",
      ),
    ).toEqual([]);
  });

  it("matches boolean values exactly and categorical values case-insensitively", () => {
    expect(
      filterMaterialIdsByProperties(
        materialIds,
        fixtureProperties,
        [{ ...ferroelectricFilter, value: false }],
        "all",
      ),
    ).toEqual(["material-b", "material-c"]);
    expect(
      filterMaterialIdsByProperties(
        materialIds,
        fixtureProperties,
        [{ ...semiconductorFilter, values: [" semiconductor "] }],
        "all",
      ),
    ).toEqual(["material-a", "material-b"]);
  });

  it("treats empty categorical and numeric controls as cleared filters", () => {
    const emptyFilters: PropertyFilter[] = [
      {
        kind: "categorical",
        propertyType: "electrical-class",
        values: [],
      },
      { kind: "numeric", propertyType: "band-gap", unit: "eV" },
    ];
    expect(getActivePropertyFilters(emptyFilters)).toEqual([]);
    expect(
      filterMaterialIdsByProperties(
        [...materialIds, "material-a"],
        fixtureProperties,
        emptyFilters,
        "all",
      ),
    ).toEqual(materialIds);
    expect(clearPropertyFilters()).toEqual([]);
  });

  it("returns an explicit zero-result state without a fallback", () => {
    const result = buildPropertyFilterResult(
      materialIds,
      fixtureProperties,
      [
        {
          kind: "categorical",
          propertyType: "electrical-class",
          values: ["Conductor"],
        },
      ],
      "all",
    );
    expect(result).toEqual({
      matchingMaterialIds: [],
      visibleResultCount: 0,
      activeFilters: [
        {
          kind: "categorical",
          propertyType: "electrical-class",
          values: ["Conductor"],
        },
      ],
      hasActiveFilters: true,
      isZeroResult: true,
    });
  });

  it("exposes visible IDs and selection helpers without introducing duplicates", () => {
    const matching = getVisibleMatchingMaterialIds(
      materialIds,
      fixtureProperties,
      [semiconductorFilter],
      "all",
    );
    expect(matching).toEqual(["material-a", "material-b"]);
    expect(
      selectAllMatchingMaterialIds(
        ["material-c", "material-a", "material-c"],
        matching,
      ),
    ).toEqual(["material-c", "material-a", "material-b"]);
    expect(
      addMatchingMaterialId(["material-a"], "material-b", matching),
    ).toEqual(["material-a", "material-b"]);
    expect(
      addMatchingMaterialId(["material-a"], "material-d", matching),
    ).toEqual(["material-a"]);
  });

  it("rejects malformed numeric intervals deterministically", () => {
    const malformed = property("material-a", "band-gap", {
      minimumValue: 3,
      maximumValue: 2,
      unit: "eV",
    });
    expect(matchesPropertyFilter(malformed, visibleGapFilter)).toBe(false);
    expect(
      matchesPropertyFilter(fixtureProperties[1], {
        ...visibleGapFilter,
        minimumValue: 4,
        maximumValue: 1,
      }),
    ).toBe(false);
  });
});
