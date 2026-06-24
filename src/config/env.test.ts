import { describe, expect, test } from "vitest";
import { getPublicEnv, normalizeLoopbackApiBaseUrl } from "@/config/env";

describe("normalizeLoopbackApiBaseUrl", () => {
  test("keeps non-loopback hosts unchanged", () => {
    expect(
      normalizeLoopbackApiBaseUrl("https://api.inflightos.test", "localhost"),
    ).toBe("https://api.inflightos.test");
  });

  test("aligns 127 backend to localhost frontend", () => {
    expect(
      normalizeLoopbackApiBaseUrl("http://127.0.0.1:7000", "localhost"),
    ).toBe("http://localhost:7000");
  });

  test("aligns localhost backend to 127 frontend", () => {
    expect(
      normalizeLoopbackApiBaseUrl("http://localhost:7000", "127.0.0.1"),
    ).toBe("http://127.0.0.1:7000");
  });
});

describe("getPublicEnv", () => {
  test("aligns the validated base url to the active browser loopback host", () => {
    expect(
      getPublicEnv({ NEXT_PUBLIC_API_BASE_URL: "http://127.0.0.1:7000" }),
    ).toEqual({ NEXT_PUBLIC_API_BASE_URL: "http://localhost:7000" });
  });
});
