import { ProjectDetailPage } from "@/modules/projects/ProjectDetailPage";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectDetailPage projectId={projectId} />;
}
