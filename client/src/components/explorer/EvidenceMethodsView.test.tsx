import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { propertiesByMaterialId } from "@/lib/electrodynamicProperties";
import { materialCatalog } from "@/lib/materialCatalog";
import { EvidenceMethodsView } from "./EvidenceMethodsView";

const alphaBismuthOxide = materialCatalog.find(
  ({ id }) => id === "bi-alpha-bi2o3",
);
const magnesiumOxide = materialCatalog.find(({ id }) => id === "mg-mgo");
const zincSulfideWurtzite = materialCatalog.find(
  ({ id }) => id === "mat-zinc-sulfide-wurtzite",
);
const magnesiumProperty = propertiesByMaterialId.get("mg-mgo")?.[0];
const alphaBismuthProperty = propertiesByMaterialId.get("bi-alpha-bi2o3")?.[0];

if (
  !alphaBismuthOxide ||
  !magnesiumOxide ||
  !zincSulfideWurtzite ||
  !magnesiumProperty ||
  !alphaBismuthProperty
) {
  throw new Error(
    "Required evidence-view fixtures are missing from the catalog",
  );
}

describe("EvidenceMethodsView", () => {
  it("renders explicit scope controls and an accessible mode-level evidence ledger", () => {
    const markup = renderToStaticMarkup(
      <EvidenceMethodsView
        materials={materialCatalog}
        selectedMaterialIds={[alphaBismuthOxide.id, magnesiumOxide.id]}
      />,
    );

    expect(markup).toContain('aria-label="Choose evidence material scope"');
    expect(markup).toContain("Selected materials (2)");
    expect(markup).toContain(`All ${materialCatalog.length} materials`);
    expect(markup).toContain("Per-Raman-mode evidence ledger");
    expect(markup).toContain("Symmetry / assignment");
    expect(markup).toContain("Direct source");
    expect(markup).toContain("Spectrum / sample / conditions");
    expect(markup).toContain("scroll horizontally to see all columns");
    expect(markup).toContain("review details for");
  });

  it("preserves one-sided property bounds and scalar measurement frequency", () => {
    const markup = renderToStaticMarkup(
      <EvidenceMethodsView
        materials={materialCatalog}
        selectedMaterialIds={[magnesiumOxide.id]}
      />,
    );

    expect(markup).toContain("≤ 0.01");
    expect(markup).not.toContain("≤ 0.01 1");
    expect(markup).not.toContain("0.01–0.01");
    expect(markup).toContain("Reference frequency:");
    expect(markup).toContain("1,000,000,000,000");
  });

  it("makes focused evidence state and its return path explicit", () => {
    const markup = renderToStaticMarkup(
      <EvidenceMethodsView
        materials={materialCatalog}
        selectedMaterialIds={[magnesiumOxide.id]}
        focusedMaterialId={alphaBismuthOxide.id}
        onClearFocus={() => undefined}
      />,
    );

    expect(markup).toContain("Focused material active");
    expect(markup).toContain("Focused evidence:");
    expect(markup).toContain("Return to selected materials");
  });

  it("focuses an exact property record and derives its material scope from that record", () => {
    const markup = renderToStaticMarkup(
      <EvidenceMethodsView
        materials={materialCatalog}
        selectedMaterialIds={[alphaBismuthOxide.id]}
        focusedMaterialId={alphaBismuthOxide.id}
        focusedPropertyRecordId={magnesiumProperty.id}
        onClearFocus={() => undefined}
      />,
    );
    const rowId = `property-evidence-record-${encodeURIComponent(magnesiumProperty.id)}`;

    expect(markup).toContain("Focused property record active");
    expect(markup).toContain("Focused property record:");
    expect(markup).toContain(magnesiumProperty.id);
    expect(markup).toContain(`id="${rowId}"`);
    expect(markup).toContain(
      `data-property-record-id="${magnesiumProperty.id}"`,
    );
    expect(markup).toContain('data-focused="true"');
    expect(markup).toContain('tabindex="0"');
    expect(markup).toContain('aria-current="true"');
    expect(markup).toContain("Focused property evidence record");
    expect(markup).not.toContain(
      `data-property-record-id="${alphaBismuthProperty.id}"`,
    );
  });

  it("keeps broad curation citations separate from focused material support", () => {
    const markup = renderToStaticMarkup(
      <EvidenceMethodsView
        materials={materialCatalog}
        selectedMaterialIds={[alphaBismuthOxide.id]}
        focusedMaterialId={alphaBismuthOxide.id}
      />,
    );
    const sourceRegistryStart = markup.indexOf("Source registry");
    const curationLedgerStart = markup.indexOf("Curation issue ledger");
    const directRegistryMarkup = markup.slice(
      sourceRegistryStart,
      curationLedgerStart,
    );
    const issueLedgerMarkup = markup.slice(curationLedgerStart);

    expect(sourceRegistryStart).toBeGreaterThan(-1);
    expect(curationLedgerStart).toBeGreaterThan(sourceRegistryStart);
    expect(directRegistryMarkup).toContain("Direct material support only");
    expect(directRegistryMarkup).not.toContain("src-mgo-thz-wide");
    expect(issueLedgerMarkup).toContain("Issue-trail citations");
    expect(issueLedgerMarkup).toContain("src-mgo-thz-wide");
    expect(issueLedgerMarkup).toContain(
      "not treated as direct support for every material",
    );
  });

  it("keeps THz review-rationale citations out of focused direct support", () => {
    const markup = renderToStaticMarkup(
      <EvidenceMethodsView
        materials={materialCatalog}
        selectedMaterialIds={[zincSulfideWurtzite.id]}
        focusedMaterialId={zincSulfideWurtzite.id}
      />,
    );
    const coverageMatrixStart = markup.indexOf("Record-level coverage matrix");
    const sourceRegistryStart = markup.indexOf("Source registry");
    const curationLedgerStart = markup.indexOf("Curation issue ledger");
    const reviewDisclosureMarkup = markup.slice(
      coverageMatrixStart,
      markup.indexOf("Per-Raman-mode evidence ledger"),
    );
    const directRegistryMarkup = markup.slice(
      sourceRegistryStart,
      curationLedgerStart,
    );

    expect(coverageMatrixStart).toBeGreaterThan(-1);
    expect(reviewDisclosureMarkup).toContain("Review-rationale citations");
    expect(reviewDisclosureMarkup).toContain("src-thz-zns");
    expect(reviewDisclosureMarkup).toContain(
      "not automatically direct, phase-specific material support",
    );
    expect(reviewDisclosureMarkup).not.toContain("et al..");
    expect(directRegistryMarkup).not.toContain("src-thz-zns");
  });
});
