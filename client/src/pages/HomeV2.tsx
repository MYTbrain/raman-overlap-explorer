import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileCode2,
  Plus,
  Printer,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  ModeTable,
  OverlapMatrix,
  ScatterView,
  SpectralView,
} from "@/components/explorer/ExplorerViews";
import { ElectrodynamicDashboard } from "@/components/explorer/ElectrodynamicDashboard";
import { EvidenceMethodsView } from "@/components/explorer/EvidenceMethodsView";
import { Slider } from "@/components/ui/slider";
import {
  clusterSharedBands,
  computePairwiseMatches,
  generateCrossCollectionPairs,
  generateUniqueMaterialPairs,
  type ComparisonSession,
  type ElectrodynamicAnnotationReference,
  type MaterialPair,
  type PropertyFilter,
} from "@/lib/comparisonEngine";
import {
  buildComparisonExportPayload,
  serializeComparisonCsv,
  type ComparisonExportInput,
  type ElectrodynamicAnnotations,
  type JsonValue,
} from "@/lib/comparisonExports";
import {
  addSelectedMaterial,
  addSelectedMaterials,
  clearSelectedMaterials,
  createComparisonSession,
  getSelectionState,
  loadComparisonPreset,
  removeSelectedMaterial,
  replaceSelectedMaterials,
  restoreComparisonWorkspace,
  searchMaterialPhases,
  serializeComparisonWorkspace,
  setActiveMaterialPair,
  type ComparisonSessionCatalog,
  type ComparisonWorkspaceState,
} from "@/lib/comparisonSession";
import {
  propertiesByMaterialId,
  propertyDefinitionById,
  type StructuredElectrodynamicProperty,
} from "@/lib/electrodynamicProperties";
import {
  CATALOG_CORPUS_VERSION,
  CATALOG_SCHEMA_VERSION,
  comparisonPresetCatalog,
  curationIssueCatalog,
  curationRecordCatalog,
  evidenceSourceCatalog,
  getPresetMaterialIds,
  materialById,
  materialCatalog,
  materialCollectionCatalog,
  materialProvenanceById,
  ramanModeCatalog,
  ramanSpectrumCatalog,
  sourceById,
  spectrumByMaterialId,
} from "@/lib/materialCatalog";
import { bismuthCompounds, magnesiumCompounds } from "@/lib/ramanData";
import { materialThzEvidenceReviewById } from "@/lib/thzReview";

type ExplorerTab =
  | "spectral"
  | "matrix"
  | "scatter"
  | "table"
  | "properties"
  | "evidence";

const STORAGE_KEY = "raman-mode-explorer:v2:workspace";
const PALETTE = [
  "#f97316",
  "#22d3ee",
  "#4ade80",
  "#facc15",
  "#2dd4bf",
  "#fb7185",
  "#38bdf8",
  "#a3e635",
  "#fb923c",
  "#34d399",
  "#eab308",
  "#06b6d4",
] as const;

const sessionCatalog: ComparisonSessionCatalog = {
  presets: comparisonPresetCatalog,
  collections: materialCollectionCatalog,
  materials: materialCatalog,
  defaultPresetId: "bi-mg",
};

const legacyColorByName = new Map(
  [...bismuthCompounds, ...magnesiumCompounds].map((material) => [
    material.name,
    material.color,
  ]),
);

const colorById = new Map(
  materialCatalog.map((material, index) => [
    material.id,
    legacyColorByName.get(material.name) ?? PALETTE[index % PALETTE.length],
  ]),
);

function unorderedPairKey(pair: MaterialPair): string {
  return pair[0] < pair[1]
    ? `${pair[0]}\u0000${pair[1]}`
    : `${pair[1]}\u0000${pair[0]}`;
}

function pairsEqual(
  left: MaterialPair | undefined,
  right: MaterialPair | undefined,
) {
  return Boolean(
    left && right && unorderedPairKey(left) === unorderedPairKey(right),
  );
}

function dataRangeForMaterialIds(
  materialIds: readonly string[],
): [number, number] {
  const selected = new Set(materialIds);
  const shifts = ramanModeCatalog
    .filter((mode) => selected.has(mode.materialId))
    .map(({ shiftCm1 }) => shiftCm1);
  if (!shifts.length) return [0, 500];
  return [0, Math.max(100, Math.ceil(Math.max(...shifts) / 100) * 100)];
}

function overviewRangeForMaterialIds(
  materialIds: readonly string[],
): [number, number] {
  const fullRange = dataRangeForMaterialIds(materialIds);
  const hasFingerprintMode = ramanModeCatalog.some(
    (mode) => materialIds.includes(mode.materialId) && mode.shiftCm1 <= 1200,
  );
  return hasFingerprintMode ? [0, Math.min(fullRange[1], 1200)] : fullRange;
}

const defaultBiMgRange = overviewRangeForMaterialIds(
  getPresetMaterialIds("bi-mg"),
);
const completeCatalogRange = dataRangeForMaterialIds(
  materialCatalog.map(({ id }) => id),
);
const propertyRecordById = new Map(
  Array.from(propertiesByMaterialId.values())
    .flat()
    .map((record) => [record.id, record]),
);

function freshWorkspace(): ComparisonWorkspaceState {
  const session = createComparisonSession(sessionCatalog, "bi-mg", {
    frequencyRangeCm1: defaultBiMgRange,
    minimumParticipants: 2,
  });
  return {
    session: { ...session, activePair: undefined },
    tableMode: "pairwise",
  };
}

function restoreWorkspace(): ComparisonWorkspaceState {
  if (typeof window === "undefined") return freshWorkspace();
  const storedWorkspace = window.localStorage.getItem(STORAGE_KEY);
  if (!storedWorkspace) return freshWorkspace();
  return restoreComparisonWorkspace(storedWorkspace, sessionCatalog, "bi-mg", {
    frequencyRangeCm1: defaultBiMgRange,
    minimumParticipants: 2,
  }).state;
}

function normalizeParticipantThreshold(
  session: ComparisonSession,
): ComparisonSession {
  const maximum = Math.max(2, session.selectedMaterialIds.length);
  return {
    ...session,
    minimumParticipants: Math.max(
      2,
      Math.min(session.minimumParticipants, maximum),
    ),
  };
}

function downloadBlob(contents: BlobPart, type: string, filename: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function propertyRecordDisplayLabel(
  property: StructuredElectrodynamicProperty,
): string {
  const definition = propertyDefinitionById.get(property.propertyType);
  const unit =
    property.unit && property.unit !== "1" ? ` ${property.unit}` : "";
  const value =
    property.numericValue !== undefined
      ? `${property.numericValue}${unit}`
      : property.booleanValue !== undefined
        ? property.booleanValue
          ? "Yes"
          : "No"
        : (property.categoricalValue ?? property.textValue ?? "descriptive");
  const modeRange = property.modeRangeCm1
    ? ` @ ${property.modeRangeCm1[0]}–${property.modeRangeCm1[1]} cm⁻¹`
    : "";
  return `${definition?.label ?? property.legacyLabel ?? property.propertyType}: ${value}${modeRange}`;
}

const propertyLabelByRecordId = new Map(
  Array.from(propertiesByMaterialId.values())
    .flat()
    .map((property) => [property.id, propertyRecordDisplayLabel(property)]),
);

export function buildSelectedEvidenceExportRecords(
  materialIds: readonly string[],
) {
  const selectedMaterialIds = Array.from(new Set(materialIds));
  const materialProvenance = selectedMaterialIds
    .map((id) => materialProvenanceById.get(id))
    .filter((record) => record !== undefined);
  const issueIds = new Set(
    materialProvenance.flatMap(
      ({ issueIds: provenanceIssueIds }) => provenanceIssueIds,
    ),
  );

  return {
    materialProvenance,
    thzEvidenceReviews: selectedMaterialIds
      .map((id) => materialThzEvidenceReviewById.get(id))
      .filter((review) => review !== undefined),
    curationIssues: curationIssueCatalog.filter(({ id }) => issueIds.has(id)),
    electrodynamicProperties: selectedMaterialIds.flatMap(
      (id) => propertiesByMaterialId.get(id) ?? [],
    ),
  };
}

function annotationReferencesForModes(
  modes: readonly { materialId: string; shiftCm1: number }[],
): ElectrodynamicAnnotationReference[] {
  return modes.flatMap(({ materialId, shiftCm1 }) => {
    const propertyRecordIds = (propertiesByMaterialId.get(materialId) ?? [])
      .filter(
        (record) =>
          record.legacyContext !== "mode-insight" ||
          (record.modeRangeCm1 !== undefined &&
            shiftCm1 >= record.modeRangeCm1[0] &&
            shiftCm1 <= record.modeRangeCm1[1]),
      )
      .map(({ id }) => id);
    return propertyRecordIds.length ? [{ materialId, propertyRecordIds }] : [];
  });
}

function Readout({
  value,
  label,
  accent,
}: {
  value: string | number;
  label: string;
  accent: string;
}) {
  return (
    <div
      className="rounded-sm border border-white/[0.08] bg-[#080d12] px-5 py-4 shadow-[0_8px_28px_rgba(0,0,0,.18)]"
      style={{ borderTop: `2px solid ${accent}` }}
    >
      <div
        className="font-mono text-[28px] font-semibold leading-none tracking-[-0.02em]"
        style={{ color: accent }}
      >
        {value}
      </div>
      <div className="mt-2 text-[11px] text-slate-500">{label}</div>
    </div>
  );
}

function Panel({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative rounded-md border border-white/[0.09] bg-[#090e13] shadow-[inset_0_1px_0_rgba(255,255,255,.035),0_10px_30px_rgba(0,0,0,.22)]">
      <div className="absolute -top-px left-5 z-10 border-x border-cyan-300/25 bg-[#090e13] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-300/80">
        {label}
      </div>
      <div className="p-4 pt-7 lg:p-5 lg:pt-7">{children}</div>
    </section>
  );
}

export default function HomeV2() {
  const [workspace, setWorkspace] =
    useState<ComparisonWorkspaceState>(restoreWorkspace);
  const [activeTab, setActiveTab] = useState<ExplorerTab>("spectral");
  const [evidenceFocusMaterialId, setEvidenceFocusMaterialId] =
    useState<string>();
  const [evidenceFocusPropertyRecordId, setEvidenceFocusPropertyRecordId] =
    useState<string>();
  const evidencePanelRef = useRef<HTMLDivElement>(null);
  const shouldFocusEvidencePanelRef = useRef(false);
  const [materialQuery, setMaterialQuery] = useState("");
  const session = workspace.session;

  const clearEvidenceFocus = useCallback(() => {
    setEvidenceFocusMaterialId(undefined);
    setEvidenceFocusPropertyRecordId(undefined);
  }, []);

  const handleShowEvidence = useCallback(
    (materialId?: string, propertyRecordId?: string) => {
      const propertyRecord = propertyRecordId
        ? propertyRecordById.get(propertyRecordId)
        : undefined;
      setEvidenceFocusMaterialId(propertyRecord?.materialId ?? materialId);
      setEvidenceFocusPropertyRecordId(propertyRecord?.id);
      shouldFocusEvidencePanelRef.current = !propertyRecord;
      setActiveTab("evidence");
    },
    [],
  );

  const updateSession = useCallback(
    (updater: (current: ComparisonSession) => ComparisonSession) => {
      setWorkspace((current) => ({
        ...current,
        session: normalizeParticipantThreshold(updater(current.session)),
      }));
    },
    [],
  );

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      serializeComparisonWorkspace(workspace),
    );
  }, [workspace]);

  const selectedMaterials = useMemo(
    () =>
      session.selectedMaterialIds
        .map((id) => materialById.get(id))
        .filter((material): material is NonNullable<typeof material> =>
          Boolean(material),
        ),
    [session.selectedMaterialIds],
  );
  const selectedIdSet = useMemo(
    () => new Set(session.selectedMaterialIds),
    [session.selectedMaterialIds],
  );
  const selectedModes = useMemo(
    () => ramanModeCatalog.filter((mode) => selectedIdSet.has(mode.materialId)),
    [selectedIdSet],
  );
  const selectionState = useMemo(
    () => getSelectionState(session.selectedMaterialIds),
    [session.selectedMaterialIds],
  );
  const selectedModesInRange = useMemo(
    () =>
      selectedModes.filter(
        ({ shiftCm1 }) =>
          shiftCm1 >= session.frequencyRangeCm1[0] &&
          shiftCm1 <= session.frequencyRangeCm1[1],
      ),
    [selectedModes, session.frequencyRangeCm1],
  );
  const searchResults = useMemo(
    () => searchMaterialPhases(materialCatalog, materialQuery),
    [materialQuery],
  );

  const bismuthIds = useMemo(
    () =>
      new Set(
        materialCollectionCatalog.find(({ id }) => id === "bismuth")
          ?.materialIds ?? [],
      ),
    [],
  );
  const magnesiumIds = useMemo(
    () =>
      new Set(
        materialCollectionCatalog.find(({ id }) => id === "magnesium")
          ?.materialIds ?? [],
      ),
    [],
  );
  const selectedBismuthIds = session.selectedMaterialIds.filter((id) =>
    bismuthIds.has(id),
  );
  const selectedMagnesiumIds = session.selectedMaterialIds.filter((id) =>
    magnesiumIds.has(id),
  );
  const isRectangularBiMg =
    session.presetId === "bi-mg" &&
    selectedBismuthIds.length > 0 &&
    selectedMagnesiumIds.length > 0 &&
    session.selectedMaterialIds.every(
      (id) => bismuthIds.has(id) || magnesiumIds.has(id),
    );
  const comparisonPairs = useMemo(
    () =>
      isRectangularBiMg
        ? generateCrossCollectionPairs(selectedBismuthIds, selectedMagnesiumIds)
        : generateUniqueMaterialPairs(session.selectedMaterialIds),
    [
      isRectangularBiMg,
      selectedBismuthIds,
      selectedMagnesiumIds,
      session.selectedMaterialIds,
    ],
  );
  const pairKeys = useMemo(
    () => new Set(comparisonPairs.map(unorderedPairKey)),
    [comparisonPairs],
  );
  const pairwiseMatches = useMemo(
    () =>
      computePairwiseMatches(
        comparisonPairs,
        selectedModesInRange,
        session.toleranceCm1,
      ).map((match) => ({
        ...match,
        electrodynamicAnnotationReferences: annotationReferencesForModes([
          { materialId: match.materialAId, shiftCm1: match.modeA.shiftCm1 },
          { materialId: match.materialBId, shiftCm1: match.modeB.shiftCm1 },
        ]),
      })),
    [comparisonPairs, selectedModesInRange, session.toleranceCm1],
  );
  const strongestAvailablePair = useMemo(() => {
    const countByPair = new Map<
      string,
      { pair: MaterialPair; count: number }
    >();
    for (const match of pairwiseMatches) {
      const pair: MaterialPair = [match.materialAId, match.materialBId];
      const key = unorderedPairKey(pair);
      const existing = countByPair.get(key);
      if (existing) existing.count += 1;
      else countByPair.set(key, { pair, count: 1 });
    }
    return (
      Array.from(countByPair.values()).sort(
        (left, right) =>
          right.count - left.count ||
          unorderedPairKey(left.pair).localeCompare(
            unorderedPairKey(right.pair),
          ),
      )[0]?.pair ?? comparisonPairs[0]
    );
  }, [comparisonPairs, pairwiseMatches]);
  const effectiveActivePair = useMemo(() => {
    if (
      session.activePair &&
      pairKeys.has(unorderedPairKey(session.activePair))
    )
      return session.activePair;
    return strongestAvailablePair;
  }, [pairKeys, session.activePair, strongestAvailablePair]);

  useEffect(() => {
    if (
      effectiveActivePair &&
      !pairsEqual(session.activePair, effectiveActivePair)
    ) {
      updateSession((current) =>
        setActiveMaterialPair(current, effectiveActivePair),
      );
    }
  }, [effectiveActivePair, session.activePair, updateSession]);

  useEffect(() => {
    if (activeTab !== "evidence" || !shouldFocusEvidencePanelRef.current)
      return;
    shouldFocusEvidencePanelRef.current = false;
    evidencePanelRef.current?.focus();
  }, [activeTab]);

  const allSharedBands = useMemo(
    () =>
      selectionState.canCompare
        ? clusterSharedBands(
            session.selectedMaterialIds,
            selectedModesInRange,
            session.toleranceCm1,
            session.minimumParticipants,
          ).map((band) => ({
            ...band,
            electrodynamicAnnotationReferences: annotationReferencesForModes(
              band.representatives.map(({ materialId, mode }) => ({
                materialId,
                shiftCm1: mode.shiftCm1,
              })),
            ),
          }))
        : [],
    [
      selectionState.canCompare,
      selectedModesInRange,
      session.minimumParticipants,
      session.selectedMaterialIds,
      session.toleranceCm1,
    ],
  );
  const sharedBands = allSharedBands;

  const defaultPresetIds = getPresetMaterialIds(session.presetId ?? "custom");
  const presetModified =
    session.presetId !== "custom" &&
    (defaultPresetIds.length !== session.selectedMaterialIds.length ||
      defaultPresetIds.some((id) => !selectedIdSet.has(id)));

  const selectedEvidenceExportRecords = useMemo(
    () => buildSelectedEvidenceExportRecords(session.selectedMaterialIds),
    [session.selectedMaterialIds],
  );
  const {
    materialProvenance: selectedMaterialProvenance,
    thzEvidenceReviews: selectedThzReviews,
    curationIssues: selectedCurationIssues,
  } = selectedEvidenceExportRecords;

  const sourceIds = useMemo(
    () =>
      Array.from(
        new Set([
          ...session.selectedMaterialIds.flatMap(
            (id) => spectrumByMaterialId.get(id)?.sourceIds ?? [],
          ),
          ...selectedMaterialProvenance.flatMap((provenance) => [
            ...provenance.identitySourceIds,
            ...provenance.phaseSourceIds,
            ...provenance.spectrumSourceIds,
          ]),
          ...selectedCurationIssues.flatMap(
            ({ sourceIds: issueSourceIds }) => issueSourceIds,
          ),
          ...selectedThzReviews.flatMap(
            ({ sourceIds: reviewSourceIds }) => reviewSourceIds,
          ),
          ...session.selectedMaterialIds.flatMap((id) =>
            (propertiesByMaterialId.get(id) ?? []).flatMap(({ sourceId }) =>
              sourceId ? [sourceId] : [],
            ),
          ),
          ...pairwiseMatches.flatMap((match) =>
            [match.modeA.sourceId, match.modeB.sourceId].filter(
              (id): id is string => Boolean(id),
            ),
          ),
          ...sharedBands.flatMap(
            ({ sourceIds: bandSourceIds }) => bandSourceIds,
          ),
        ]),
      ),
    [
      pairwiseMatches,
      selectedCurationIssues,
      selectedMaterialProvenance,
      selectedThzReviews,
      session.selectedMaterialIds,
      sharedBands,
    ],
  );
  const electrodynamicAnnotations = useMemo<ElectrodynamicAnnotations>(() => {
    const annotations: Record<string, readonly JsonValue[]> = {};
    const valuesForReferences = (
      references: readonly ElectrodynamicAnnotationReference[],
    ): JsonValue[] =>
      references.flatMap(({ materialId, propertyRecordIds }) =>
        propertyRecordIds.flatMap((propertyRecordId) => {
          const property = propertyRecordById.get(propertyRecordId);
          return property
            ? [
                {
                  materialId,
                  propertyRecordId,
                  propertyType: property.propertyType,
                  numericValue: property.numericValue ?? null,
                  minimumValue: property.minimumValue ?? null,
                  maximumValue: property.maximumValue ?? null,
                  booleanValue: property.booleanValue ?? null,
                  categoricalValue: property.categoricalValue ?? null,
                  textValue: property.textValue ?? null,
                  unit: property.unit ?? null,
                  temperatureK: property.temperatureK ?? null,
                  measurementFrequencyHz:
                    property.measurementFrequencyHz ?? null,
                  crystalDirection: property.crystalDirection ?? null,
                  mechanism: property.mechanism ?? null,
                  measurementBasis: property.measurementBasis ?? null,
                  thzApplicability: property.thzApplicability ?? null,
                  method: property.method ?? null,
                  frequencyRangeTHz: property.frequencyRangeTHz ?? null,
                  temperatureRangeK: property.temperatureRangeK ?? null,
                  sampleForm: property.sampleForm ?? null,
                  conditionsNote: property.conditionsNote ?? null,
                  modeRangeCm1: property.modeRangeCm1 ?? null,
                  severity: property.severity ?? null,
                  evidenceType: property.evidenceType,
                  sourceId: property.sourceId ?? null,
                  provenanceStatus: property.provenanceStatus,
                  significance: property.significance,
                },
              ]
            : [];
        }),
      );

    for (const match of pairwiseMatches) {
      annotations[match.id] = valuesForReferences(
        match.electrodynamicAnnotationReferences,
      );
    }
    for (const band of sharedBands) {
      annotations[band.id] = valuesForReferences(
        band.electrodynamicAnnotationReferences,
      );
    }
    return annotations;
  }, [pairwiseMatches, sharedBands]);

  const exportBase = useMemo<Omit<ComparisonExportInput, "generatedAt">>(
    () => ({
      schemaVersion: CATALOG_SCHEMA_VERSION,
      corpusVersion: CATALOG_CORPUS_VERSION,
      presetId: session.presetId ?? "custom",
      selectedMaterials,
      activePair: effectiveActivePair,
      frequencyRangeCm1: session.frequencyRangeCm1,
      toleranceCm1: session.toleranceCm1,
      minimumParticipants: session.minimumParticipants,
      propertyFilters: session.propertyFilters,
      propertyFilterLogic: session.propertyFilterLogic,
      pairwiseMatches,
      sharedBands,
      electrodynamicAnnotations,
      sourceIds,
    }),
    [
      effectiveActivePair,
      electrodynamicAnnotations,
      pairwiseMatches,
      selectedMaterials,
      session,
      sharedBands,
      sourceIds,
    ],
  );

  const handlePresetChange = (presetId: string) => {
    clearEvidenceFocus();
    setWorkspace((current) => {
      const loaded = loadComparisonPreset(
        current.session,
        presetId,
        sessionCatalog,
      );
      return {
        ...current,
        session: normalizeParticipantThreshold({
          ...loaded,
          activePair: undefined,
          frequencyRangeCm1: loaded.selectedMaterialIds.length
            ? overviewRangeForMaterialIds(loaded.selectedMaterialIds)
            : completeCatalogRange,
        }),
      };
    });
  };

  const resetWorkspace = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setWorkspace(freshWorkspace());
    setActiveTab("spectral");
    setMaterialQuery("");
    clearEvidenceFocus();
  };

  const handleExportJson = () => {
    const generatedAt = new Date().toISOString();
    const payload = buildComparisonExportPayload({
      ...exportBase,
      generatedAt,
    });
    const data = {
      title: "Raman Mode Explorer v2",
      ...payload,
      materials: selectedMaterials,
      spectra: session.selectedMaterialIds
        .map((id) => spectrumByMaterialId.get(id))
        .filter(Boolean),
      ...selectedEvidenceExportRecords,
      sources: sourceIds.map((id) => sourceById.get(id)).filter(Boolean),
    };
    downloadBlob(
      JSON.stringify(data, null, 2),
      "application/json;charset=utf-8",
      `raman-comparison-${session.presetId ?? "custom"}.json`,
    );
  };

  const handleExportCsv = () => {
    const csv = serializeComparisonCsv({
      ...exportBase,
      generatedAt: new Date().toISOString(),
    });
    downloadBlob(
      csv,
      "text/csv;charset=utf-8",
      `raman-comparison-${session.presetId ?? "custom"}.csv`,
    );
  };

  const handleOfflineExport = () => {
    const payload = buildComparisonExportPayload({
      ...exportBase,
      generatedAt: new Date().toISOString(),
    });
    const rows = pairwiseMatches
      .map(
        (match) =>
          `<tr><td>${escapeHtml(materialById.get(match.materialAId)?.name ?? match.materialAId)}</td><td>${match.modeA.shiftCm1}</td><td>${escapeHtml(materialById.get(match.materialBId)?.name ?? match.materialBId)}</td><td>${match.modeB.shiftCm1}</td><td>${match.absoluteDeltaCm1.toFixed(2)}</td></tr>`,
      )
      .join("");
    const embedded = JSON.stringify(payload).replaceAll("<", "\\u003c");
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Raman comparison offline report</title><style>body{font:14px system-ui;background:#0b1020;color:#dbeafe;margin:0;padding:2rem}main{max-width:1100px;margin:auto}h1{font:600 24px Georgia}code,th,td{font-family:ui-monospace,monospace}section{border:1px solid #ffffff1f;border-radius:8px;padding:1rem;margin:1rem 0}table{width:100%;border-collapse:collapse}th,td{padding:.5rem;border-bottom:1px solid #ffffff18;text-align:left;font-size:12px}.muted{color:#94a3b8}</style></head><body><main><h1>Raman Mode Explorer · Offline Report</h1><p class="muted">Preset ${escapeHtml(payload.presetId)} · generated ${escapeHtml(payload.generatedAt)} · ${payload.selectedMaterials.length} materials · ${payload.pairwiseMatches.length} pairwise matches · ${payload.sharedBands.length} shared bands</p><section><h2>Comparison session</h2><pre>${escapeHtml(JSON.stringify(payload, null, 2))}</pre></section><section><h2>Pairwise matches</h2><table><thead><tr><th>Material A</th><th>cm⁻¹ A</th><th>Material B</th><th>cm⁻¹ B</th><th>|Δ|</th></tr></thead><tbody>${rows || '<tr><td colspan="5">Zero results for this session.</td></tr>'}</tbody></table></section><script type="application/json" id="comparison-data">${embedded}</script></main></body></html>`;
    downloadBlob(
      html,
      "text/html;charset=utf-8",
      `raman-comparison-${session.presetId ?? "custom"}-offline.html`,
    );
  };

  const tabs: { id: ExplorerTab; label: string }[] = [
    { id: "spectral", label: "Spectral View" },
    { id: "matrix", label: "Overlap Matrix" },
    { id: "scatter", label: "Scatter Plot" },
    { id: "table", label: "Mode Table" },
    { id: "properties", label: "Electrodynamic Properties" },
    { id: "evidence", label: "Evidence & Methods" },
  ];

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight")
      nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === "ArrowLeft")
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    const nextTab = tabs[nextIndex];
    setActiveTab(nextTab.id);
    document.getElementById(`tab-${nextTab.id}`)?.focus();
  };

  const currentPresetCuration = curationRecordCatalog.filter(
    ({ collectionId }) => collectionId === session.presetId,
  );
  const matchedPairCount = new Set(
    pairwiseMatches.map(({ materialAId, materialBId }) =>
      materialAId < materialBId
        ? `${materialAId}\u0000${materialBId}`
        : `${materialBId}\u0000${materialAId}`,
    ),
  ).size;
  const pairSummaries = Array.from(
    pairwiseMatches
      .reduce((summaryByPair, match) => {
        const pair: MaterialPair = [match.materialAId, match.materialBId];
        const key = unorderedPairKey(pair);
        const summary = summaryByPair.get(key) ?? {
          pair,
          count: 0,
          shiftsCm1: [] as number[],
        };
        summary.count += 1;
        summary.shiftsCm1.push(match.centerShiftCm1);
        summaryByPair.set(key, summary);
        return summaryByPair;
      }, new Map<string, { pair: MaterialPair; count: number; shiftsCm1: number[] }>())
      .values(),
  ).sort(
    (left, right) =>
      right.count - left.count ||
      unorderedPairKey(left.pair).localeCompare(unorderedPairKey(right.pair)),
  );
  const sidebarGroups = isRectangularBiMg
    ? [
        {
          label: "Bismuth",
          materialIds: selectedBismuthIds,
          accent: "#fb923c",
        },
        {
          label: "Magnesium",
          materialIds: selectedMagnesiumIds,
          accent: "#34d399",
        },
      ]
    : [
        {
          label:
            comparisonPresetCatalog.find(({ id }) => id === session.presetId)
              ?.label ?? "Selected phases",
          materialIds: session.selectedMaterialIds,
          accent: "#22d3ee",
        },
      ];
  const summaryReadouts = (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Readout
        value={pairwiseMatches.length}
        label={
          isRectangularBiMg
            ? "Overlapping Modes Identified"
            : "Pairwise Mode Matches"
        }
        accent="#fb923c"
      />
      <Readout
        value={matchedPairCount}
        label={
          isRectangularBiMg
            ? "Compound Pairs with Overlaps"
            : "Material Pairs with Matches"
        }
        accent="#22d3ee"
      />
      <Readout
        value={
          isRectangularBiMg
            ? selectedBismuthIds.length
            : selectedMaterials.length
        }
        label={
          isRectangularBiMg
            ? "Bismuth Compounds Studied"
            : "Material Phases Studied"
        }
        accent="#fbbf24"
      />
      <Readout
        value={
          isRectangularBiMg ? selectedMagnesiumIds.length : sharedBands.length
        }
        label={
          isRectangularBiMg
            ? "Magnesium Compounds Studied"
            : `Shared Bands ≥${session.minimumParticipants}`
        }
        accent="#34d399"
      />
    </div>
  );
  const controlRangeMaximum = Math.max(
    session.frequencyRangeCm1[1],
    dataRangeForMaterialIds(session.selectedMaterialIds)[1],
  );

  return (
    <div className="min-h-screen bg-[#05090d] text-slate-200 print:bg-white print:text-black">
      <header className="border-b border-cyan-300/15 bg-[#05090d]/95 px-4 py-3 backdrop-blur lg:px-7 print:hidden">
        <div className="flex w-full flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md border border-cyan-300/30 bg-cyan-300/[0.06] text-cyan-300 shadow-[0_0_22px_rgba(34,211,238,.08)]">
              <svg
                width="24"
                height="22"
                viewBox="0 0 22 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M1 17 C4 17 6 4 11 3 C16 4 18 17 21 17"
                  stroke="#22d3ee"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <line
                  x1="1"
                  y1="17"
                  x2="21"
                  y2="17"
                  stroke="rgba(34,211,238,.35)"
                  strokeWidth=".75"
                />
                <circle cx="11" cy="3" r="1.5" fill="#22d3ee" />
                <path
                  d="M5 17 C6.5 17 7.5 12 8.5 11.5 C9.5 12 10 17 11.5 17"
                  stroke="rgba(251,146,60,.75)"
                  strokeWidth="1"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl leading-none text-white">
                Raman Mode Overlap Explorer
              </h1>
              <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.22em] text-cyan-300/65">
                Multi-material · phase-specific · Raman comparison
              </div>
            </div>
          </div>
          <div className="ml-auto hidden items-center gap-5 font-mono text-[10px] text-slate-600 xl:flex">
            <span>
              <strong className="mr-1 text-orange-400">
                {pairwiseMatches.length}
              </strong>
              mode matches
            </span>
            <span>
              <strong className="mr-1 text-cyan-300">{matchedPairCount}</strong>
              material pairs
            </span>
            <span>
              <strong className="mr-1 text-emerald-300">
                {selectedMaterials.length}
              </strong>
              selected phases
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="instrument-button border-orange-300/20 text-orange-300 hover:border-orange-300/40 hover:bg-orange-300/[0.06] hover:text-orange-200"
            >
              <Download size={13} /> CSV
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="instrument-button border-cyan-300/20 text-cyan-300"
            >
              <Download size={13} /> JSON
            </button>
            <button
              type="button"
              onClick={handleOfflineExport}
              className="instrument-button border-emerald-300/20 text-emerald-300 hover:border-emerald-300/40 hover:bg-emerald-300/[0.06] hover:text-emerald-200"
            >
              <FileCode2 size={13} /> Offline HTML
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="instrument-button"
            >
              <Printer size={13} /> Print
            </button>
            <button
              type="button"
              onClick={resetWorkspace}
              className="instrument-button"
            >
              <RotateCcw size={13} /> Reset
            </button>
            <div className="rounded-sm border border-cyan-300/20 bg-cyan-300/[0.05] px-2.5 py-1.5 font-mono text-[9px] text-cyan-300">
              ±{session.toleranceCm1} cm⁻¹ tolerance
            </div>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4.25rem)] w-full items-start">
        <aside className="sticky top-0 hidden h-[calc(100vh-4.25rem)] w-60 shrink-0 flex-col border-r border-white/[0.08] bg-[#05090d] print:hidden xl:flex">
          <div className="border-b border-white/[0.07] px-4 py-4">
            <label
              htmlFor="sidebar-comparison-preset"
              className="grid gap-1 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-600"
            >
              Comparison preset
              <select
                id="sidebar-comparison-preset"
                value={session.presetId ?? "custom"}
                onChange={(event) => handlePresetChange(event.target.value)}
                className="mt-1 w-full rounded-sm border border-cyan-300/20 bg-[#060b0f] px-2 py-2 font-mono text-[10px] normal-case tracking-normal text-cyan-200 outline-none focus-visible:border-cyan-200 focus-visible:ring-2 focus-visible:ring-cyan-300/15"
              >
                {comparisonPresetCatalog.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-1 text-[10px] text-slate-600">
              {selectedMaterials.length} material phases · {matchedPairCount}{" "}
              matched pairs
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <div className="space-y-5">
              {sidebarGroups.map((group) => (
                <div key={group.label}>
                  <div
                    className="mb-2 flex items-center gap-2 px-1 font-mono text-[9px] uppercase tracking-[0.2em]"
                    style={{ color: group.accent }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: group.accent }}
                    />
                    {group.label}
                  </div>
                  <div className="space-y-px">
                    {group.materialIds.map((materialId) => {
                      const material = materialById.get(materialId);
                      if (!material) return null;
                      const matchCount = pairwiseMatches.filter(
                        (match) =>
                          match.materialAId === materialId ||
                          match.materialBId === materialId,
                      ).length;
                      const strongestPair = pairSummaries.find(({ pair }) =>
                        pair.includes(materialId),
                      );
                      const active = Boolean(
                        effectiveActivePair?.includes(materialId),
                      );
                      return (
                        <button
                          key={materialId}
                          type="button"
                          disabled={!strongestPair}
                          title={
                            strongestPair
                              ? `Show the strongest active pair involving ${material.name}`
                              : `${material.name} has no matches in the current range`
                          }
                          onClick={() =>
                            strongestPair &&
                            updateSession((current) =>
                              setActiveMaterialPair(
                                current,
                                strongestPair.pair,
                              ),
                            )
                          }
                          className={`flex w-full items-center gap-2 rounded-sm border-l-2 px-2 py-1.5 text-left transition ${active ? "bg-white/[0.045]" : "border-transparent hover:bg-white/[0.025]"}`}
                          style={{
                            borderLeftColor: active
                              ? (colorById.get(materialId) ?? group.accent)
                              : "transparent",
                          }}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-mono text-[10px] text-slate-400">
                              {material.name}
                            </span>
                            <span className="block truncate font-mono text-[8px] text-slate-700">
                              {material.formula}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono text-[9px] text-slate-600">
                            {matchCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/[0.08] px-3 py-4">
            <div className="mb-2 px-1 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-600">
              Top pairs
            </div>
            <div className="space-y-1.5">
              {pairSummaries.slice(0, 4).map((summary) => {
                const left = materialById.get(summary.pair[0]);
                const right = materialById.get(summary.pair[1]);
                return (
                  <button
                    key={unorderedPairKey(summary.pair)}
                    type="button"
                    onClick={() =>
                      updateSession((current) =>
                        setActiveMaterialPair(current, summary.pair),
                      )
                    }
                    className="w-full rounded-sm border border-transparent px-2 py-1.5 text-left hover:border-white/[0.07] hover:bg-white/[0.025] focus-visible:outline-2 focus-visible:outline-cyan-300"
                  >
                    <span className="flex items-center gap-1 font-mono text-[9px]">
                      <span className="min-w-0 flex-1 truncate text-orange-300/80">
                        {left?.name ?? summary.pair[0]}
                      </span>
                      <span className="text-slate-700">↔</span>
                      <span className="min-w-0 flex-1 truncate text-emerald-300/80">
                        {right?.name ?? summary.pair[1]}
                      </span>
                      <span className="shrink-0 text-orange-400">
                        ×{summary.count}
                      </span>
                    </span>
                  </button>
                );
              })}
              {!pairSummaries.length && (
                <p className="px-2 text-[10px] leading-4 text-slate-700">
                  No matched pairs in the current range.
                </p>
              )}
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-4 p-4 lg:p-5">
          {summaryReadouts}
          <details className="group rounded-sm border border-white/[0.07] bg-[#070c10] print:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-2.5 font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-300/75 focus-visible:outline-2 focus-visible:outline-cyan-300">
              <span>
                Materials & comparison session · {selectedMaterials.length}{" "}
                phases
              </span>
              <span className="text-slate-600 group-open:hidden">
                Expand catalog controls
              </span>
              <span className="hidden text-slate-600 group-open:inline">
                Collapse catalog controls
              </span>
            </summary>
            <div className="border-t border-white/[0.06] p-3">
              <Panel label="Comparison session · locally persisted">
                <div className="grid gap-5 xl:grid-cols-[18rem_minmax(0,1fr)]">
                  <div className="space-y-3">
                    <label
                      htmlFor="comparison-preset"
                      className="grid gap-1 font-mono text-[9px] uppercase tracking-widest text-slate-500"
                    >
                      Comparison preset
                      <select
                        id="comparison-preset"
                        value={session.presetId ?? "custom"}
                        onChange={(event) =>
                          handlePresetChange(event.target.value)
                        }
                        className="rounded-md border border-cyan-300/25 bg-slate-950 px-3 py-2.5 text-xs normal-case tracking-normal text-cyan-100 outline-none focus-visible:border-cyan-200 focus-visible:ring-2 focus-visible:ring-cyan-300/20"
                      >
                        {comparisonPresetCatalog.map((preset) => (
                          <option key={preset.id} value={preset.id}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-wider">
                      <span className="rounded border border-white/10 px-2 py-1 text-slate-500">
                        {selectionState.kind} selection
                      </span>
                      {presetModified && (
                        <span className="rounded border border-amber-300/25 bg-amber-300/[0.06] px-2 py-1 text-amber-200">
                          preset modified
                        </span>
                      )}
                      <span className="text-slate-600">
                        {comparisonPairs.length} calculated material pairs
                      </span>
                    </div>
                    <p
                      className="text-xs leading-5 text-slate-500"
                      role="status"
                    >
                      {selectionState.kind === "empty" &&
                        "No materials selected. Add material phases to begin."}
                      {selectionState.kind === "one" &&
                        "One material selected. Add one more to enable comparison."}
                      {selectionState.kind === "two" &&
                        "Two materials selected. Their pair is active automatically."}
                      {selectionState.kind === "many" &&
                        `${selectionState.count} materials selected. Choose any active pair without changing the full set.`}
                      {isRectangularBiMg &&
                        " Bi × Mg retains its cross-collection comparison contract."}
                    </p>
                  </div>

                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
                        Selected material phases · {selectedMaterials.length}
                      </div>
                      <button
                        type="button"
                        onClick={() => updateSession(clearSelectedMaterials)}
                        disabled={!selectedMaterials.length}
                        className="rounded px-2 py-1 font-mono text-[9px] text-slate-500 hover:bg-white/5 hover:text-slate-300 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-cyan-300"
                      >
                        Clear complete selection
                      </button>
                    </div>
                    <div className="flex min-h-10 flex-wrap gap-2 rounded-md border border-white/[0.08] bg-black/10 p-2">
                      {selectedMaterials.map((material) => {
                        const provenance = materialProvenanceById.get(
                          material.id,
                        );
                        return (
                          <div
                            key={material.id}
                            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] py-1 pl-2.5 pr-1 text-[10px]"
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ background: colorById.get(material.id) }}
                              aria-hidden="true"
                            />
                            <span className="text-slate-300">
                              {material.name}
                            </span>
                            <span className="font-mono text-slate-500">
                              {material.formula}
                            </span>
                            <span
                              className={
                                provenance?.status === "source-backed"
                                  ? "font-mono text-[8px] uppercase text-emerald-300"
                                  : "font-mono text-[8px] uppercase text-amber-300"
                              }
                            >
                              {provenance?.status === "source-backed"
                                ? "sourced"
                                : "source gap"}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${material.name}`}
                              onClick={() =>
                                updateSession((current) =>
                                  removeSelectedMaterial(current, material.id),
                                )
                              }
                              className="grid h-5 w-5 place-items-center rounded-full text-slate-500 hover:bg-rose-300/10 hover:text-rose-200 focus-visible:outline-2 focus-visible:outline-cyan-300"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        );
                      })}
                      {!selectedMaterials.length && (
                        <span className="self-center px-2 text-xs text-slate-600">
                          The selection is empty; results remain empty.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 border-t border-white/[0.07] pt-5 xl:grid-cols-[minmax(20rem,1.25fr)_minmax(26rem,1fr)]">
                  <div>
                    <label
                      htmlFor="material-search"
                      className="grid gap-1 font-mono text-[9px] uppercase tracking-widest text-slate-500"
                    >
                      Add material · search name, formula, alias, element,
                      class, phase, or polymorph
                      <span className="relative">
                        <Search
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"
                          size={14}
                          aria-hidden="true"
                        />
                        <input
                          id="material-search"
                          value={materialQuery}
                          onChange={(event) =>
                            setMaterialQuery(event.target.value)
                          }
                          placeholder="Example: alpha quartz, semiconductor, SiO2…"
                          className="w-full rounded-md border border-white/10 bg-slate-950 py-2.5 pl-9 pr-3 text-xs normal-case tracking-normal text-slate-200 outline-none placeholder:text-slate-700 focus-visible:border-cyan-300"
                        />
                      </span>
                    </label>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {materialQuery && (
                        <button
                          type="button"
                          onClick={() =>
                            updateSession((current) =>
                              replaceSelectedMaterials(
                                current,
                                searchResults.map(({ id }) => id),
                              ),
                            )
                          }
                          disabled={!searchResults.length}
                          className="rounded border border-cyan-300/20 bg-cyan-300/[0.05] px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-wider text-cyan-200 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-cyan-300"
                        >
                          Replace selection with {searchResults.length} results
                        </button>
                      )}
                      <span className="font-mono text-[9px] text-slate-600">
                        {searchResults.length} catalog matches
                      </span>
                    </div>
                  </div>
                  <div
                    className="max-h-36 overflow-auto rounded-md border border-white/[0.08] bg-black/10 p-1"
                    aria-label="Material search results"
                  >
                    {searchResults.slice(0, 40).map((material) => {
                      const selected = selectedIdSet.has(material.id);
                      return (
                        <div
                          key={material.id}
                          className="flex items-center justify-between gap-3 rounded px-2 py-1.5 hover:bg-white/[0.025]"
                        >
                          <span className="min-w-0 truncate text-[11px] text-slate-300">
                            {material.name}{" "}
                            <span className="font-mono text-slate-500">
                              {material.formula}
                            </span>
                          </span>
                          <div className="flex shrink-0 gap-1">
                            <button
                              type="button"
                              disabled={selected}
                              onClick={() =>
                                updateSession((current) =>
                                  addSelectedMaterial(current, material.id),
                                )
                              }
                              className="rounded px-2 py-1 font-mono text-[9px] text-cyan-200 hover:bg-cyan-300/10 disabled:text-slate-700 focus-visible:outline-2 focus-visible:outline-cyan-300"
                            >
                              <Plus size={10} className="mr-1 inline" />
                              {selected ? "Added" : "Add"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateSession((current) =>
                                  replaceSelectedMaterials(current, [
                                    material.id,
                                  ]),
                                )
                              }
                              className="rounded px-2 py-1 font-mono text-[9px] text-slate-500 hover:bg-white/5 hover:text-slate-300 focus-visible:outline-2 focus-visible:outline-cyan-300"
                            >
                              Only
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {!searchResults.length && (
                      <div className="px-3 py-8 text-center text-xs text-slate-600">
                        Zero materials match this search. Nothing is
                        substituted.
                      </div>
                    )}
                  </div>
                </div>
              </Panel>
            </div>
          </details>

          <Panel label="Analysis controls">
            <div className="flex flex-wrap items-center gap-4">
              <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.2em] text-slate-600">
                Frequency range
              </span>
              <div className="min-w-64 flex-1 px-1">
                <Slider
                  min={0}
                  max={controlRangeMaximum}
                  step={1}
                  value={[
                    session.frequencyRangeCm1[0],
                    session.frequencyRangeCm1[1],
                  ]}
                  onValueChange={(values) =>
                    updateSession((current) => ({
                      ...current,
                      frequencyRangeCm1: [values[0], values[1]],
                    }))
                  }
                  className="[&_[data-slot=slider-track]]:bg-white/[0.08] [&_[data-slot=slider-range]]:bg-cyan-400 [&_[data-slot=slider-thumb]]:border-cyan-300 [&_[data-slot=slider-thumb]]:bg-[#081016]"
                />
              </div>
              <span className="shrink-0 font-mono text-[10px] text-cyan-300">
                {session.frequencyRangeCm1[0]}–{session.frequencyRangeCm1[1]}{" "}
                cm⁻¹
                <span className="ml-2 text-slate-600">
                  ({(session.frequencyRangeCm1[0] * 0.0299792458).toFixed(1)}–
                  {(session.frequencyRangeCm1[1] * 0.0299792458).toFixed(1)}{" "}
                  THz)
                </span>
              </span>
            </div>
            <details className="group mt-3 border-t border-white/[0.06] pt-2">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.16em] text-slate-600 focus-visible:outline-2 focus-visible:outline-cyan-300">
                <span>
                  Precise controls · ±{session.toleranceCm1} cm⁻¹ · shared ≥
                  {session.minimumParticipants}
                </span>
                <span className="text-cyan-300/65 group-open:hidden">
                  Expand
                </span>
                <span className="hidden text-cyan-300/65 group-open:inline">
                  Collapse
                </span>
              </summary>
              <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-[8rem_8rem_8rem_minmax(13rem,.9fr)_minmax(14rem,1.1fr)]">
                <label className="control-label">
                  Tolerance (cm⁻¹)
                  <input
                    type="number"
                    title="Inclusive maximum Raman-shift difference for a pairwise match"
                    min={0}
                    step="0.5"
                    value={session.toleranceCm1}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (Number.isFinite(value) && value >= 0)
                        updateSession((current) => ({
                          ...current,
                          toleranceCm1: value,
                        }));
                    }}
                    className="control-input"
                  />
                </label>
                <label className="control-label">
                  Frequency min
                  <input
                    type="number"
                    title="Lower Raman-shift limit applied before comparison"
                    min={0}
                    value={session.frequencyRangeCm1[0]}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (
                        Number.isFinite(value) &&
                        value >= 0 &&
                        value <= session.frequencyRangeCm1[1]
                      )
                        updateSession((current) => ({
                          ...current,
                          frequencyRangeCm1: [
                            value,
                            current.frequencyRangeCm1[1],
                          ],
                        }));
                    }}
                    className="control-input"
                  />
                </label>
                <label className="control-label">
                  Frequency max
                  <input
                    type="number"
                    title="Upper Raman-shift limit applied before comparison"
                    min={session.frequencyRangeCm1[0]}
                    value={session.frequencyRangeCm1[1]}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (
                        Number.isFinite(value) &&
                        value >= session.frequencyRangeCm1[0]
                      )
                        updateSession((current) => ({
                          ...current,
                          frequencyRangeCm1: [
                            current.frequencyRangeCm1[0],
                            value,
                          ],
                        }));
                    }}
                    className="control-input"
                  />
                </label>
                <label className="control-label">
                  Shared-band threshold
                  <select
                    value={session.minimumParticipants}
                    disabled={selectedMaterials.length < 2}
                    title="Minimum number of unique selected materials required in a shared band"
                    onChange={(event) =>
                      updateSession((current) => ({
                        ...current,
                        minimumParticipants: Number(event.target.value),
                      }))
                    }
                    className="control-input"
                  >
                    {selectedMaterials.length < 2 ? (
                      <option value={2}>Unavailable · select at least 2</option>
                    ) : (
                      Array.from(
                        { length: selectedMaterials.length - 1 },
                        (_, index) => index + 2,
                      ).map((value) => (
                        <option key={value} value={value}>
                          {value} of {selectedMaterials.length}
                        </option>
                      ))
                    )}
                  </select>
                </label>
                <div className="grid gap-1">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
                    Active pair
                  </span>
                  <select
                    value={
                      effectiveActivePair
                        ? `${effectiveActivePair[0]}\u0000${effectiveActivePair[1]}`
                        : ""
                    }
                    disabled={!comparisonPairs.length}
                    title="Pair shown in the scatter view and highlighted in the matrix"
                    onChange={(event) => {
                      const [left, right] = event.target.value.split("\u0000");
                      if (left && right)
                        updateSession((current) =>
                          setActiveMaterialPair(current, [left, right]),
                        );
                    }}
                    className="control-input"
                  >
                    <option value="">No valid pair</option>
                    {comparisonPairs.map((pair) => {
                      const left = materialById.get(pair[0]);
                      const right = materialById.get(pair[1]);
                      return (
                        <option
                          key={unorderedPairKey(pair)}
                          value={`${pair[0]}\u0000${pair[1]}`}
                        >
                          {left ? `${left.name} (${left.formula})` : pair[0]} ↔{" "}
                          {right ? `${right.name} (${right.formula})` : pair[1]}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[9px] text-slate-600">
                <span>
                  {session.frequencyRangeCm1[0]}–{session.frequencyRangeCm1[1]}{" "}
                  cm⁻¹ ·{" "}
                  {(session.frequencyRangeCm1[0] * 0.0299792458).toFixed(2)}–
                  {(session.frequencyRangeCm1[1] * 0.0299792458).toFixed(2)} THz
                </span>
                <button
                  type="button"
                  title="Reset the limits to include every selected Raman mode"
                  onClick={() =>
                    updateSession((current) => ({
                      ...current,
                      frequencyRangeCm1: current.selectedMaterialIds.length
                        ? dataRangeForMaterialIds(current.selectedMaterialIds)
                        : completeCatalogRange,
                    }))
                  }
                  className="rounded px-2 py-1 text-cyan-300/70 hover:bg-cyan-300/[0.06] focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                  Use selected-data range
                </button>
              </div>
            </details>
          </Panel>

          <div
            className="overflow-x-auto border-b border-white/10 print:hidden"
            role="tablist"
            aria-label="Explorer views"
          >
            <div className="flex min-w-max">
              {tabs.map((tab, tabIndex) => (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={activeTab === tab.id ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, tabIndex)}
                  className={`-mb-px border-b-2 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider focus-visible:outline-2 focus-visible:outline-cyan-300 ${activeTab === tab.id ? "border-cyan-300 bg-cyan-300/[0.04] text-cyan-200" : "border-transparent text-slate-500 hover:text-slate-300"}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
            ref={evidencePanelRef}
          >
            {activeTab === "spectral" && (
              <Panel label="Spectral · generalized frequency ruler">
                <SpectralView
                  materials={selectedMaterials}
                  materialById={materialById}
                  colorById={colorById}
                  frequencyRangeCm1={session.frequencyRangeCm1}
                  modes={selectedModes}
                  matches={pairwiseMatches}
                  sharedBands={sharedBands}
                />
              </Panel>
            )}
            {activeTab === "matrix" && (
              <Panel
                label={
                  isRectangularBiMg
                    ? "Matrix · rectangular Bi × Mg"
                    : "Matrix · symmetric material comparison"
                }
              >
                <p className="mb-4 text-xs leading-5 text-slate-500">
                  Cells report pairwise match counts at ±{session.toleranceCm1}{" "}
                  cm⁻¹. Selecting a cell changes only the active pair; the full
                  material selection is preserved.
                </p>
                <OverlapMatrix
                  rowMaterialIds={
                    isRectangularBiMg
                      ? selectedBismuthIds
                      : session.selectedMaterialIds
                  }
                  columnMaterialIds={
                    isRectangularBiMg
                      ? selectedMagnesiumIds
                      : session.selectedMaterialIds
                  }
                  symmetric={!isRectangularBiMg}
                  matches={pairwiseMatches}
                  materialById={materialById}
                  colorById={colorById}
                  activePair={effectiveActivePair}
                  onActivePair={(pair) =>
                    updateSession((current) =>
                      setActiveMaterialPair(current, pair),
                    )
                  }
                />
              </Panel>
            )}
            {activeTab === "scatter" && (
              <Panel label="Scatter · active-pair frequency correlation">
                <p className="mb-4 text-xs leading-5 text-slate-500">
                  Only the active pair is plotted. Changing it from this
                  selector or the matrix never removes other selected materials.
                </p>
                <ScatterView
                  activePair={effectiveActivePair}
                  matches={pairwiseMatches}
                  materialById={materialById}
                  colorById={colorById}
                  frequencyRangeCm1={session.frequencyRangeCm1}
                  onActivePair={(pair) =>
                    updateSession((current) =>
                      setActiveMaterialPair(current, pair),
                    )
                  }
                />
              </Panel>
            )}
            {activeTab === "table" && (
              <Panel label="Table · pairwise and shared-band evidence">
                <ModeTable
                  mode={
                    workspace.tableMode === "pairwise" ? "pairwise" : "shared"
                  }
                  onModeChange={(mode) =>
                    setWorkspace((current) => ({
                      ...current,
                      tableMode:
                        mode === "pairwise" ? "pairwise" : "shared-bands",
                    }))
                  }
                  matches={pairwiseMatches}
                  sharedBands={sharedBands}
                  materialById={materialById}
                  propertyLabelByRecordId={propertyLabelByRecordId}
                />
              </Panel>
            )}
            {activeTab === "properties" && (
              <Panel label="Electrodynamic · source-backed response atlas">
                <ElectrodynamicDashboard
                  materials={materialCatalog}
                  selectedMaterialIds={session.selectedMaterialIds}
                  filters={session.propertyFilters}
                  logic={session.propertyFilterLogic}
                  onFiltersChange={(filters: PropertyFilter[]) =>
                    updateSession((current) => ({
                      ...current,
                      propertyFilters: filters,
                    }))
                  }
                  onLogicChange={(logic) =>
                    updateSession((current) => ({
                      ...current,
                      propertyFilterLogic: logic,
                    }))
                  }
                  onAddMaterial={(materialId) =>
                    updateSession((current) =>
                      addSelectedMaterial(current, materialId),
                    )
                  }
                  onSelectAllMatching={(materialIds) =>
                    updateSession((current) =>
                      addSelectedMaterials(current, materialIds),
                    )
                  }
                  onShowEvidence={handleShowEvidence}
                />
              </Panel>
            )}
            {activeTab === "evidence" && (
              <Panel label="Evidence · sources, methods, and curation trail">
                <EvidenceMethodsView
                  materials={materialCatalog}
                  selectedMaterialIds={session.selectedMaterialIds}
                  focusedMaterialId={evidenceFocusMaterialId}
                  focusedPropertyRecordId={evidenceFocusPropertyRecordId}
                  onClearFocus={clearEvidenceFocus}
                />
              </Panel>
            )}
          </div>

          <Panel label="Corpus provenance · curation state">
            <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
              <div>
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                  <Database size={13} /> Corpus {CATALOG_CORPUS_VERSION}
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {materialCatalog.length} canonical material phases ·{" "}
                  {ramanSpectrumCatalog.length} spectra ·{" "}
                  {ramanModeCatalog.length} modes ·{" "}
                  {evidenceSourceCatalog.length} source records. Reviewed
                  evidence gaps stay explicit and are never interpreted as
                  negative results.
                </p>
                {currentPresetCuration.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(
                      [
                        "resolved",
                        "ambiguous",
                        "unresolved",
                        "excluded-with-reason",
                      ] as const
                    ).map((state) => (
                      <span
                        key={state}
                        className="rounded border border-white/10 px-2 py-1 font-mono text-[9px] text-slate-400"
                      >
                        {state}:{" "}
                        {
                          currentPresetCuration.filter(
                            (record) => record.state === state,
                          ).length
                        }
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                {curationIssueCatalog.map((issue) => (
                  <details
                    key={issue.id}
                    className={`rounded-md border px-3 py-2 ${
                      issue.state === "open"
                        ? "border-amber-300/15 bg-amber-300/[0.025]"
                        : "border-emerald-300/15 bg-emerald-300/[0.025]"
                    }`}
                  >
                    <summary
                      className={`flex cursor-pointer list-none items-center gap-2 text-xs focus-visible:outline-2 focus-visible:outline-cyan-300 ${
                        issue.state === "open"
                          ? "text-amber-200"
                          : "text-emerald-200"
                      }`}
                    >
                      {issue.state === "open" ? (
                        <AlertTriangle size={12} />
                      ) : (
                        <CheckCircle2 size={12} />
                      )}
                      {issue.summary}
                    </summary>
                    <p className="mt-2 pl-5 text-[11px] leading-5 text-slate-500">
                      {issue.detail}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </Panel>

          <footer className="flex flex-wrap items-center justify-between gap-2 py-2 font-mono text-[9px] text-slate-700 print:text-slate-500">
            <span>
              Raman Mode Explorer · schema {CATALOG_SCHEMA_VERSION} · scientific
              units: cm⁻¹ and THz
            </span>
            <span>
              <SlidersHorizontal size={10} className="mr-1 inline" />
              Session settings remain on this device.
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
