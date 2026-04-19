import { create } from "zustand";
import type { AuthState } from "@/types/state";

interface AuthStore {
  authState: AuthState;
  setAuthState: (state: AuthState) => void;

  displayName: string | null;
  setDisplayName: (name: string | null) => void;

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
    set({ organizationId: id, organizationName: name, plan, trialEndsAt }),
  clearOrganization: () =>
    set({
      organizationId: null,
      organizationName: null,
      plan: null,
      trialEndsAt: null,
    }),
}));
