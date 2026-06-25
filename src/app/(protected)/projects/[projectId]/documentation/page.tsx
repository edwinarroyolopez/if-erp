import { Suspense } from "react";
import { DataPageState } from "@/components/data-page/DataPageState";
import { ProjectDocumentationPage } from "@/modules/projects/documentation";

export default async function Page({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <Suspense
      fallback={
        <DataPageState
          description="Preparando la documentación del proyecto."
          kind="loading"
          title="Documentación"
        />
      }
    >
      <ProjectDocumentationPage projectId={projectId} />
    </Suspense>
  );
}
