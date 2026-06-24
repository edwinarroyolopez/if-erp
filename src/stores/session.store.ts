import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";

export type AuthStatus = "bootstrapping" | "authenticated" | "anonymous";

export type SessionStore = {
  status: AuthStatus;
  accessToken: string | null;
  setBootstrapping: () => void;
  setAuthenticated: (accessToken: string) => void;
  updateAccessToken: (accessToken: string) => void;
  setAnonymous: () => void;
  clear: () => void;
};

const initialState = {
  status: "bootstrapping" as AuthStatus,
  accessToken: null,
};

export const sessionStore = createStore<SessionStore>()((set) => ({
  ...initialState,
  setBootstrapping: () => {
    set({ status: "bootstrapping", accessToken: null });
  },
  setAuthenticated: (accessToken) => {
    set({ status: "authenticated", accessToken });
  },
  updateAccessToken: (accessToken) => {
    set((state) => ({
      status: state.status === "anonymous" ? "authenticated" : state.status,
      accessToken,
    }));
  },
  setAnonymous: () => {
    set({ status: "anonymous", accessToken: null });
  },
  clear: () => {
    set({ status: "anonymous", accessToken: null });
  },
}));

export function useSessionStore<T>(selector: (state: SessionStore) => T) {
  return useStore(sessionStore, selector);
}

export function resetSessionStore() {
  sessionStore.setState(initialState);
}
