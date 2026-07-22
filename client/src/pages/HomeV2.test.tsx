import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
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
  });
});
