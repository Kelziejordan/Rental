// filepath: src/stores/auth.store.ts
// Zustand global state store for authentication
// Mandate 1: State Determinism
// Mandate 5: Domain/State Separation

import { create } from "zustand";
import type { AuthState } from "@/types/state";

interface AuthStore {
  // Auth state
  authState: AuthState;
  setAuthState: (state: AuthState) => void;

  // User profile
  displayName: string | null;
  setDisplayName: (name: string | null) => void;

  // Organization
  organizationId: string | null;
  organizationName: string | null;
  plan: "trial" | "pro" | null;
  trialEndsAt: string | null;
  setOrganization: (org: {
    id: string;
    name: string;
    plan: "trial" | "pro";
    trialEndsAt: string | null;
  }) => void;
  clearOrganization: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  authState: { status: "loading" },
  setAuthState: (state) => set({ authState: state }),

  displayName: null,
  setDisplayName: (name) => set({ displayName: name }),

  organizationId: null,
  organizationName: null,
  plan: null,
  trialEndsAt: null,
  setOrganization: ({ id, name, plan, trialEndsAt }) =>
    set({
      organizationId: id,
      organizationName: name,
      plan,
      trialEndsAt,
    }),
  clearOrganization: () =>
    set({
      organizationId: null,
      organizationName: null,
      plan: null,
      trialEndsAt: null,
    }),
}));
