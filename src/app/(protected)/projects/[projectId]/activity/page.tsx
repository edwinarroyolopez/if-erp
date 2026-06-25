import { ProjectActivityPage } from "@/modules/projects/activity/ProjectActivityPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectActivityPage projectId={projectId} />;
}
