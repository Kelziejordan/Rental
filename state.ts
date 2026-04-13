// filepath: src/types/state.ts
// Mandate 1: State Determinism
// All async state uses strict discriminated unions
// Boolean isLoading/isError flags are strictly forbidden

export type RemoteData<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: ErrorMetadata };

export interface ErrorMetadata {
  code: string;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
}

export type InspectionRunnerState =
  | { status: "idle" }
  | { status: "loading_template" }
  | { status: "in_progress"; completedFields: number; totalFields: number }
  | { status: "uploading_photos"; uploaded: number; total: number }
  | { status: "analyzing"; message: string }
  | { status: "complete"; inspectionId: string }
  | { status: "error"; error: ErrorMetadata };

export type SyncState =
  | { status: "synced" }
  | { status: "pending"; count: number }
  | { status: "syncing" }
  | { status: "error"; error: ErrorMetadata };

export type AuthState =
  | { status: "loading" }
  | { status: "authenticated"; userId: string; email: string }
  | { status: "unauthenticated" };
