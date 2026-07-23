import type { StructuredElectrodynamicProperty } from "./electrodynamicProperties";

export type CuratedPropertyInput = Omit<
  StructuredElectrodynamicProperty,
  "id" | "evidenceType" | "provenanceStatus"
> & {
  readonly suffix: string;
  readonly evidenceType?: StructuredElectrodynamicProperty["evidenceType"];
};

export function curatedProperty(
  input: CuratedPropertyInput,
): StructuredElectrodynamicProperty {
  const { suffix, ...record } = input;
  return {
    id: `${record.materialId}:curated:${record.propertyType}:${suffix}`,
    evidenceType:
      input.evidenceType ??
      (input.measurementBasis === "first-principles"
        ? "computed"
        : "experimental"),
    provenanceStatus: "sourced",
    ...record,
  };
}
