import { Badge } from "@/components/ui/badge";

export function VersionBadge({ version }: { version: number }) {
  return <Badge tone="info">v{version}</Badge>;
}
