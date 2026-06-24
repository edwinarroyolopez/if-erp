import { ProjectSurfacePlaceholderPage } from "@/modules/projects/ProjectSurfacePlaceholderPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectSurfacePlaceholderPage projectId={projectId} surface="documentation" />;
}
