export function resolveSafeNextPath(nextPath: string | null | undefined, fallback = "/dashboard") {
  if (!nextPath || !nextPath.startsWith("/")) {
    return fallback;
  }

  if (nextPath.startsWith("//")) {
    return fallback;
  }

  return nextPath;
}
