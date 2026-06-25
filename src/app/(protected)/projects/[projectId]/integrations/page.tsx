import { ProjectIntegrationsPage } from "@/modules/projects/integrations/ProjectIntegrationsPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectIntegrationsPage projectId={projectId} />;
}
