import { ProjectScrumPage } from "@/modules/projects/scrum/ProjectScrumPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectScrumPage projectId={projectId} />;
}
