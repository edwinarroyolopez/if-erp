import { ProjectTeamPage } from "@/modules/projects/team/ProjectTeamPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectTeamPage projectId={projectId} />;
}
