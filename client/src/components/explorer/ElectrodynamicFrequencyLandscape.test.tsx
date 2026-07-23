import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import {
  structuredElectrodynamicProperties,
  type StructuredElectrodynamicProperty,
} from "@/lib/electrodynamicProperties";
import { materialCatalog } from "@/lib/materialCatalog";
import {
  buildPropertyFrequencyLandscape,
  CM1_TO_THZ,
  ElectrodynamicFrequencyLandscape,
  formatPropertyValue,
  THZ_TO_CM1,
} from "./ElectrodynamicFrequencyLandscape";

const materialById = new Map(
  materialCatalog.map((material) => [material.id, material]),
);

function recordById(id: string): StructuredElectrodynamicProperty {
  const record = structuredElectrodynamicProperties.find(
    (candidate) => candidate.id === id,
  );
  if (!record) throw new Error(`Missing test property record: ${id}`);
  return record;
}

describe("electrodynamic frequency landscape", () => {
  it("keeps the THz and reciprocal-centimeter axes synchronized", () => {
    expect(CM1_TO_THZ).toBeCloseTo(0.0299792458, 10);
    expect(THZ_TO_CM1).toBeCloseTo(33.3564095, 7);
    expect(1 * THZ_TO_CM1).toBeCloseTo(33.3564, 4);
  });

  it("accounts for every active property without merging exact or specimen-scoped records", () => {
    const model = buildPropertyFrequencyLandscape(
      structuredElectrodynamicProperties,
      materialById,
    );

    expect(structuredElectrodynamicProperties).toHaveLength(78);
    expect(model.positioned).toHaveLength(60);
    expect(model.unpositioned).toHaveLength(18);
    expect(
      model.positioned.filter((datum) => datum.minimumTHz < datum.maximumTHz),
    ).toHaveLength(48);
    expect(
      model.positioned.filter((datum) => datum.minimumTHz === datum.maximumTHz),
    ).toHaveLength(12);
    expect(
      new Set([
        ...model.positioned.map(({ record }) => record.id),
        ...model.unpositioned.map(({ record }) => record.id),
      ]).size,
    ).toBe(78);
    expect(model.axisMinimumTHz).toBe(0.05);
    expect(model.axisMaximumTHz).toBe(200);
  });

  it("distinguishes exact features, spans, reference markers, one-sided values, and unpositioned records", () => {
    const exact = recordById(
      "mat-copper-oxide-cuprite:curated:transverse-optical-phonon:hollow-sphere-to",
    );
    const interval = recordById(
      "mat-silicon-diamond-cubic:curated:terahertz-dielectric-loss:high-resistivity-loss",
    );
    const reference = recordById(
      "mg-mgo:curated:terahertz-permittivity:one-thz-permittivity",
    );
    const oneSided = recordById(
      "mg-mgo:curated:terahertz-dielectric-loss:one-thz-loss",
    );
    const noFrequency = recordById(
      "bi-bi2te3:curated:terahertz-permittivity:bulk-single-crystal-tensor",
    );
    const model = buildPropertyFrequencyLandscape(
      [exact, interval, reference, oneSided, noFrequency],
      materialById,
    );

    expect(
      model.positioned.find(({ record }) => record.id === exact.id),
    ).toMatchObject({
      placement: "exact-feature",
      minimumTHz: 4.54,
      maximumTHz: 4.54,
    });
    expect(
      model.positioned.find(({ record }) => record.id === interval.id),
    ).toMatchObject({
      placement: "reported-span",
      minimumTHz: 0.5,
      maximumTHz: 4.5,
    });
    expect(
      model.positioned.find(({ record }) => record.id === reference.id),
    ).toMatchObject({
      placement: "span-with-reference",
      minimumTHz: 0.2,
      maximumTHz: 2,
      referenceTHz: 1,
    });
    expect(formatPropertyValue(oneSided)).toBe("≤ 0.01");
    expect(model.unpositioned.map(({ record }) => record.id)).toContain(
      noFrequency.id,
    );
  });

  it("fails closed when supplied frequency metadata is invalid", () => {
    const base = recordById(
      "mg-mgo:curated:terahertz-permittivity:one-thz-permittivity",
    );
    const invalid = {
      ...base,
      id: `${base.id}:invalid-test`,
      frequencyRangeTHz: [2, 0.2] as const,
    };
    const model = buildPropertyFrequencyLandscape([invalid], materialById);

    expect(model.positioned).toHaveLength(0);
    expect(model.unpositioned).toHaveLength(1);
    expect(model.unpositioned[0]?.reason).toBe("invalid-frequency");
  });

  it("renders actual table values, both axes, the reference legend, and the unpositioned accounting panel", () => {
    const records = [
      recordById("mg-mgo:curated:terahertz-dielectric-loss:one-thz-loss"),
      recordById(
        "bi-bi2te3:curated:terahertz-permittivity:bulk-single-crystal-tensor",
      ),
    ];
    const markup = renderToStaticMarkup(
      <ElectrodynamicFrequencyLandscape
        records={records}
        materialById={materialById}
        onShowEvidence={vi.fn()}
      />,
    );

    expect(markup).toContain("Comparable property frequency landscape");
    expect(markup).toContain("Frequency · THz · logarithmic");
    expect(markup).toContain("Spectroscopic wavenumber equivalent · cm⁻¹");
    expect(markup).toContain("Reference frequency");
    expect(markup).toContain("≤ 0.01");
    expect(markup).not.toContain("≤ 0.01 1");
    expect(markup).toContain(
      "Documented properties without quantitative frequency placement",
    );
    expect(markup).toContain(
      "Scrollable dual-unit electrodynamic frequency landscape",
    );
    expect(markup).toContain(
      "mg-mgo:curated:terahertz-dielectric-loss:one-thz-loss",
    );
  });
});
