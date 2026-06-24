export type RefreshResult = {
  accessToken: string;
};

let refreshPromise: Promise<RefreshResult> | null = null;

export function runRefreshSingleFlight(executor: () => Promise<RefreshResult>) {
  if (!refreshPromise) {
    refreshPromise = executor().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export function resetRefreshCoordinator() {
  refreshPromise = null;
}
