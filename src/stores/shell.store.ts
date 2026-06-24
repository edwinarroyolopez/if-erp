import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";

export type ShellStore = {
  sidebarCollapsed: boolean;
  mobileNavigationOpen: boolean;
  expandedNavigationGroups: string[];
  setSidebarCollapsed: (sidebarCollapsed: boolean) => void;
  setMobileNavigationOpen: (mobileNavigationOpen: boolean) => void;
  toggleNavigationGroup: (groupId: string) => void;
  closeMobileNavigation: () => void;
};

const initialState = {
  sidebarCollapsed: false,
  mobileNavigationOpen: false,
  expandedNavigationGroups: [],
};

export const shellStore = createStore<ShellStore>()((set) => ({
  ...initialState,
  setSidebarCollapsed: (sidebarCollapsed) => {
    set({ sidebarCollapsed });
  },
  setMobileNavigationOpen: (mobileNavigationOpen) => {
    set({ mobileNavigationOpen });
  },
  toggleNavigationGroup: (groupId) => {
    set((state) => ({
      expandedNavigationGroups: state.expandedNavigationGroups.includes(groupId)
        ? state.expandedNavigationGroups.filter((currentGroupId) => currentGroupId !== groupId)
        : [...state.expandedNavigationGroups, groupId],
    }));
  },
  closeMobileNavigation: () => {
    set({ mobileNavigationOpen: false });
  },
}));

export function useShellStore<T>(selector: (state: ShellStore) => T) {
  return useStore(shellStore, selector);
}

export function resetShellStore() {
  shellStore.setState(initialState);
}
