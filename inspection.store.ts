// filepath: src/stores/inspection.store.ts
// Zustand global state store for inspections
// Mandate 1: State Determinism
// Mandate 5: Domain/State Separation

import { create } from "zustand";
import type { Inspection, Template } from "@/types/database";
import type {
  InspectionRunnerState,
  SyncState,
  RemoteData,
} from "@/types/state";

interface InspectionStore {
  // Active inspection being conducted
  activeInspection: Inspection | null;
  setActiveInspection: (inspection: Inspection | null) => void;

  // Current template loaded
  activeTemplate: RemoteData<Template>;
  setActiveTemplate: (state: RemoteData<Template>) => void;

  // Inspection runner state
  runnerState: InspectionRunnerState;
  setRunnerState: (state: InspectionRunnerState) => void;

  // Offline queue
  syncState: SyncState;
  setSyncState: (state: SyncState) => void;
  offlineQueue: Inspection[];
  addToOfflineQueue: (inspection: Inspection) => void;
  removeFromOfflineQueue: (id: string) => void;
  clearOfflineQueue: () => void;

  // Field results being filled
  fieldResults: Record<string, unknown>;
  setFieldResult: (key: string, value: unknown) => void;
  clearFieldResults: () => void;

  // Notes
  notes: string;
  setNotes: (notes: string) => void;
}

export const useInspectionStore = create<InspectionStore>((set) => ({
  activeInspection: null,
  setActiveInspection: (inspection) =>
    set({ activeInspection: inspection }),

  activeTemplate: { status: "idle" },
  setActiveTemplate: (state) => set({ activeTemplate: state }),

  runnerState: { status: "idle" },
  setRunnerState: (state) => set({ runnerState: state }),

  syncState: { status: "synced" },
  setSyncState: (state) => set({ syncState: state }),

  offlineQueue: [],
  addToOfflineQueue: (inspection) =>
    set((state) => ({
      offlineQueue: [...state.offlineQueue, inspection],
    })),
  removeFromOfflineQueue: (id) =>
    set((state) => ({
      offlineQueue: state.offlineQueue.filter((i) => i.id !== id),
    })),
  clearOfflineQueue: () => set({ offlineQueue: [] }),

  fieldResults: {},
  setFieldResult: (key, value) =>
    set((state) => ({
      fieldResults: { ...state.fieldResults, [key]: value },
    })),
  clearFieldResults: () => set({ fieldResults: {} }),

  notes: "",
  setNotes: (notes) => set({ notes }),
}));
