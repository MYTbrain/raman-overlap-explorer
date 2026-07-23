import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import HomeV2 from "./HomeV2";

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
    expect(markup).toMatch(/BiFeO₃<\/span>[\s\S]*?↔<\/span>[\s\S]*?Mg₂SiO₄/);
    expect(markup).not.toContain("fuchsia");
  });

  it("starts a new browser workspace on the strongest available pair", () => {
    vi.stubGlobal("window", {
      localStorage: { getItem: () => null },
    });

    try {
      const markup = renderToStaticMarkup(<HomeV2 />);
      expect(markup).toMatch(
        /title="Show the strongest active pair involving BiFeO₃" class="[^"]*bg-white\/\[0\.045\]/,
      );
      expect(markup).toMatch(
        /title="Show the strongest active pair involving Mg₂SiO₄" class="[^"]*bg-white\/\[0\.045\]/,
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
