import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import HomeV2, { buildSelectedEvidenceExportRecords } from "./HomeV2";

describe("v2 explorer shell", () => {
  it("renders every preset, generalized tab, selected chip control, and export action", () => {
    const markup = renderToStaticMarkup(<HomeV2 />);

    for (const label of [
      "Bi × Mg",
      "12d8ba7d",
      "499e563f",
      "86a2fa56",
      "e14f067b",
      "Custom",
    ]) {
      expect(markup).toContain(label);
    }
    for (const tab of [
      "Spectral View",
      "Overlap Matrix",
      "Scatter Plot",
      "Mode Table",
      "Electrodynamic Properties",
      "Evidence &amp; Methods",
    ]) {
      expect(markup).toContain(tab);
    }
    expect(markup).toContain("Add material");
    expect(markup).toContain("Remove α-Bi₂O₃");
    expect(markup).toContain("Offline HTML");
    expect(markup).toContain("locally persisted");
    expect(markup).toContain("Raman Mode Overlap Explorer");
    expect(markup).toContain("Frequency ruler");
    expect(markup).toContain("Bismuth compounds");
    expect(markup).toContain("Magnesium compounds");
    expect(markup).toMatch(/γ-Bi₂O₃<\/span>[\s\S]*?↔<\/span>[\s\S]*?MgWO₄/);
    expect(markup).not.toContain("fuchsia");
  });

  it("starts a new browser workspace on the strongest available pair", () => {
    vi.stubGlobal("window", {
      localStorage: { getItem: () => null },
    });

    try {
      const markup = renderToStaticMarkup(<HomeV2 />);
      expect(markup).toMatch(
        /title="Show the strongest active pair involving γ-Bi₂O₃" class="[^"]*bg-white\/\[0\.045\]/,
      );
      expect(markup).toMatch(
        /title="Show the strongest active pair involving MgWO₄" class="[^"]*bg-white\/\[0\.045\]/,
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("exports the complete active-property ledger for a single-material session with no possible overlaps", () => {
    const records = buildSelectedEvidenceExportRecords(["bi-alpha-bi2o3"]);
    const review = records.thzEvidenceReviews[0];

    expect(review?.materialId).toBe("bi-alpha-bi2o3");
    expect(records.electrodynamicProperties.length).toBeGreaterThan(0);
    expect(
      records.electrodynamicProperties.map(({ materialId }) => materialId),
    ).toEqual(
      Array.from(
        { length: records.electrodynamicProperties.length },
        () => "bi-alpha-bi2o3",
      ),
    );
    expect(records.electrodynamicProperties.map(({ id }) => id)).toEqual(
      review?.propertyRecordIds,
    );
    expect(
      review?.propertyRecordIds.every((propertyRecordId) =>
        records.electrodynamicProperties.some(
          ({ id }) => id === propertyRecordId,
        ),
      ),
    ).toBe(true);
  });
});
