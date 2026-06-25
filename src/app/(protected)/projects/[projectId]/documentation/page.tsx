import { ProjectDocumentationPage } from "@/modules/projects/documentation";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return <ProjectDocumentationPage projectId={projectId} />;
}
