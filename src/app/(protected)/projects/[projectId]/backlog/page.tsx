import { ProjectBacklogPage } from "@/modules/projects/backlog/ProjectBacklogPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectBacklogPage projectId={projectId} />;
}
