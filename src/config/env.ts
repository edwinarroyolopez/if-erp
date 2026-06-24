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

  return result.data;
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
