import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.url(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

type RuntimeEnv = Record<string, string | undefined>;

export function getPublicEnv(rawEnv: RuntimeEnv = getRuntimeEnv()): PublicEnv {
  const result = publicEnvSchema.safeParse({
    NEXT_PUBLIC_API_BASE_URL: rawEnv.NEXT_PUBLIC_API_BASE_URL,
  });

  if (!result.success) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is required and must be a valid URL.");
  }

  return {
    NEXT_PUBLIC_API_BASE_URL: normalizeLoopbackApiBaseUrl(
      result.data.NEXT_PUBLIC_API_BASE_URL,
      getBrowserHostname(),
    ),
  };
}

export function normalizeLoopbackApiBaseUrl(baseUrl: string, browserHostname?: string) {
  if (!browserHostname) {
    return baseUrl;
  }

  const url = new URL(baseUrl);
  if (!isLoopbackHost(browserHostname) || !isLoopbackHost(url.hostname)) {
    return baseUrl;
  }

  if (browserHostname === url.hostname) {
    return baseUrl;
  }

  url.hostname = browserHostname;
  return url.toString().replace(/\/$/, "");
}

function getRuntimeEnv(): RuntimeEnv {
  const globalValue = globalThis as (typeof globalThis & { process?: { env?: RuntimeEnv } });

  if (globalValue.process?.env?.NEXT_PUBLIC_API_BASE_URL) {
    return globalValue.process.env;
  }

  const htmlApiBaseUrl =
    typeof document !== "undefined" ? document.documentElement.dataset.apiBaseUrl : undefined;

  if (htmlApiBaseUrl) {
    return { NEXT_PUBLIC_API_BASE_URL: htmlApiBaseUrl };
  }

  return {};
}

function getBrowserHostname() {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.location.hostname;
}

function isLoopbackHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1";
}
