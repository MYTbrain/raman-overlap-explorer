import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { materialCatalog } from "@/lib/materialCatalog";
import { ElectrodynamicDashboard } from "./ElectrodynamicDashboard";

describe("electrodynamic response atlas", () => {
  it("renders every response domain, comparable values, evidence gaps, and one-sided bounds", () => {
    const markup = renderToStaticMarkup(
      <ElectrodynamicDashboard
        materials={materialCatalog}
        selectedMaterialIds={["bi-bifeo3", "mg-mgwo4", "mg-mgo"]}
        filters={[]}
        logic="all"
        onFiltersChange={vi.fn()}
        onLogicChange={vi.fn()}
        onAddMaterial={vi.fn()}
        onSelectAllMatching={vi.fn()}
        onShowEvidence={vi.fn()}
      />,
    );

    for (const label of [
      "Charge transport",
      "Dielectric &amp; polar",
      "Magnetic &amp; coupled",
      "Phononic &amp; optical",
      "Comparable property values",
      "Comparable property frequency landscape",
      "THz-active mechanism map",
      "Complete selected-material property ledger",
    ]) {
      expect(markup).toContain(label);
    }
    expect(markup).toContain(
      'aria-label="Scrollable comparable electrodynamic property values"',
    );
    expect(markup).toContain(
      'aria-label="Scrollable THz-active mechanism table"',
    );
    expect(markup).toContain(
      'aria-label="Scrollable dual-unit electrodynamic frequency landscape',
    );
    expect(markup.indexOf("Comparable property values")).toBeLessThan(
      markup.indexOf("Comparable property frequency landscape"),
    );
    expect(
      markup.indexOf("Comparable property frequency landscape"),
    ).toBeLessThan(markup.indexOf("THz-active mechanism map"));
    expect(markup).toContain("≤ 0.01");
    expect(markup).not.toContain("≤ 0.01 1");
    expect(markup).not.toContain("0.01–0.01");
    expect(markup).toContain("MgWO₄");
    expect(markup).toContain("not yet documented");
  });
});
