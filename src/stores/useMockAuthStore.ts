import { create } from "zustand";
import { persist } from "zustand/middleware";

export type MockRole = "Admin" | "Manager" | "User" | "Guest";

export interface MockAuthState {
  isActive: boolean;
  role: MockRole | null;
  institutionCode: string | null;
  setIsActive: (isActive: boolean) => void;
  setMockSession: (role: MockRole, institutionCode: string) => void;
  clearMockSession: () => void;
  toggleHarness: () => void;
}

console.log("create:", create);
console.log("persist:", persist);

export const useMockAuthStore = create<MockAuthState>()(
  persist(
    (set) => ({
      isActive: false,
      role: null,
      institutionCode: null,

      setIsActive: (isActive) => set({ isActive }),

      setMockSession: (role, institutionCode) =>
        set({
          isActive: true,
          role,
          institutionCode,
        }),

      clearMockSession: () =>
        set({
          isActive: false,
          role: null,
          institutionCode: null,
        }),

      toggleHarness: () => set((state) => ({ isActive: !state.isActive })),
    }),
    {
      name: "auth-harness-storage",
    }
  )
);
