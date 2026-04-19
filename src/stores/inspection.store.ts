import { create } from "zustand";
import type { Inspection, Template } from "@/types/database";
import type { InspectionRunnerState, SyncState, RemoteData } from "@/types/state";

interface InspectionStore {
  activeInspection: Inspection | null;
  setActiveInspection: (inspection: Inspection | null) => void;

  activeTemplate: RemoteData<Template>;
  setActiveTemplate: (state: RemoteData<Template>) => void;

  runnerState: InspectionRunnerState;
  setRunnerState: (state: InspectionRunnerState) => void;

  syncState: SyncState;
  setSyncState: (state: SyncState) => void;
  offlineQueue: Inspection[];
  addToOfflineQueue: (inspection: Inspection) => void;
  removeFromOfflineQueue: (id: string) => void;
  clearOfflineQueue: () => void;

  fieldResults: Record<string, unknown>;
  setFieldResult: (key: string, value: unknown) => void;
  clearFieldResults: () => void;

  notes: string;
  setNotes: (notes: string) => void;
}

export const useInspectionStore = create<InspectionStore>((set) => ({
  activeInspection: null,
  setActiveInspection: (inspection) => set({ activeInspection: inspection }),

  activeTemplate: { status: "idle" },
  setActiveTemplate: (state) => set({ activeTemplate: state }),

  runnerState: { status: "idle" },
  setRunnerState: (state) => set({ runnerState: state }),

  syncState: { status: "synced" },
  setSyncState: (state) => set({ syncState: state }),

  offlineQueue: [],
  addToOfflineQueue: (inspection) =>
    set((state) => ({ offlineQueue: [...state.offlineQueue, inspection] })),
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
