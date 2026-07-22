import type { ComparisonPreset, MaterialCollection } from "./comparisonEngine";

const seeds12d8ba7d = [
  "O",
  "Si",
  "Al",
  "O₂",
  "Fe",
  "OSi",
  "H",
  "O₂Si",
  "Mg",
  "AlO",
  "FeO",
  "Mn",
  "NO₂",
  "Al₂Mg",
  "He",
  "MgO",
  "Fe₂",
  "Al₂O",
  "Mg₂O",
  "FeP₂",
  "MnN",
  "PSi",
  "Si₃",
  "FeN",
  "OP",
  "O₂P",
  "Mg₂",
  "FeMgN",
  "HeP",
  "Mn₂Si",
  "AlFeMn",
  "MnOSi",
  "Mn₂O",
  "AlFeO",
  "FeMgO",
  "HP₂",
  "FeNO",
  "AlPSi",
  "MgP₂",
] as const;

const seeds499e563f = ["Zn", "Al", "H", "Zn₂", "H₂", "AlH₂", "HZn"] as const;

const seeds86a2fa56 = [
  "Al",
  "Cu",
  "Ga",
  "AlH₂",
  "Zn",
  "H₂",
  "AlH",
  "H",
  "Ga₂",
  "C",
  "C₂",
  "H₃",
] as const;

const seedse14f067b = [
  "Si",
  "H₂",
  "H",
  "Fe₂Si",
  "Ni",
  "FeS",
  "Fe",
  "SSi₂",
  "Si₃",
  "NiS",
] as const;

export const materialCollections = [
  {
    id: "12d8ba7d",
    label: "12d8ba7d",
    seedLabels: [...seeds12d8ba7d],
    materialIds: [],
    unresolvedSeeds: [...seeds12d8ba7d],
  },
  {
    id: "499e563f",
    label: "499e563f",
    seedLabels: [...seeds499e563f],
    materialIds: [],
    unresolvedSeeds: [...seeds499e563f],
  },
  {
    id: "86a2fa56",
    label: "86a2fa56",
    seedLabels: [...seeds86a2fa56],
    materialIds: [],
    unresolvedSeeds: [...seeds86a2fa56],
  },
  {
    id: "e14f067b",
    label: "e14f067b",
    seedLabels: [...seedse14f067b],
    materialIds: [],
    unresolvedSeeds: [...seedse14f067b],
  },
] satisfies MaterialCollection[];

export const comparisonPresets = [
  {
    id: "bi-mg",
    label: "Bi × Mg",
    kind: "cross-collection",
    collectionIds: ["bismuth", "magnesium"],
  },
  {
    id: "12d8ba7d",
    label: "12d8ba7d",
    kind: "within-collection",
    collectionIds: ["12d8ba7d"],
  },
  {
    id: "499e563f",
    label: "499e563f",
    kind: "within-collection",
    collectionIds: ["499e563f"],
  },
  {
    id: "86a2fa56",
    label: "86a2fa56",
    kind: "within-collection",
    collectionIds: ["86a2fa56"],
  },
  {
    id: "e14f067b",
    label: "e14f067b",
    kind: "within-collection",
    collectionIds: ["e14f067b"],
  },
  {
    id: "custom",
    label: "Custom",
    kind: "custom",
    collectionIds: [],
  },
] satisfies ComparisonPreset[];
