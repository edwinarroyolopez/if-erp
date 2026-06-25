import { ProjectRoadmapPage } from "@/modules/projects/roadmap/ProjectRoadmapPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectRoadmapPage projectId={projectId} />;
}
