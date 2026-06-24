import { MissionsPage } from "@/modules/missions/MissionsPage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string | string[]; status?: string | string[] }>;
}) {
  const resolvedSearchParams = await searchParams;

  return (
    <MissionsPage
      projectId={Array.isArray(resolvedSearchParams.projectId) ? resolvedSearchParams.projectId[0] : resolvedSearchParams.projectId}
      status={Array.isArray(resolvedSearchParams.status) ? resolvedSearchParams.status[0] : resolvedSearchParams.status}
    />
  );
}
