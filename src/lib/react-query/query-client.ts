import { QueryClient } from "@tanstack/react-query";
import { isApiError } from "@/services/api/api-error";

const NON_RETRYABLE_STATUS_CODES = new Set([401, 403, 404, 409]);

let browserQueryClient: QueryClient | null = null;

export function shouldRetryQuery(failureCount: number, error: unknown) {
  if (failureCount >= 2) {
    return false;
  }

  if (isApiError(error) && NON_RETRYABLE_STATUS_CODES.has(error.statusCode)) {
    return false;
  }

  return true;
}

export function createAppQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 300_000,
        retry: shouldRetryQuery,
        refetchOnMount: true,
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export function getQueryClient() {
  if (!browserQueryClient) {
    browserQueryClient = createAppQueryClient();
  }

  return browserQueryClient;
}

export function clearBrowserQueryClient() {
  if (!browserQueryClient) {
    return;
  }

  void browserQueryClient.cancelQueries();
  browserQueryClient.clear();
}

export function resetQueryClientForTests() {
  browserQueryClient = null;
}
