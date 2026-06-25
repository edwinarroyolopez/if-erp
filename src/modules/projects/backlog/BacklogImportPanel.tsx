import type { ProjectBacklogImportPreviewResponse } from "@/services/api/api-contracts";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { BacklogPreview } from "./BacklogPreview";
import styles from "./ProjectBacklogPage.module.css";

export function BacklogImportPanel({
  activeRoadmapTitle,
  committing,
  disabled,
  onCommit,
  onPreview,
  preview,
  previewing,
}: {
  activeRoadmapTitle?: string;
  committing: boolean;
  disabled: boolean;
  onCommit(): void;
  onPreview(): void;
  preview: ProjectBacklogImportPreviewResponse | null;
  previewing: boolean;
}) {
  return (
    <Card>
      <CardHeader
        title="Importar candidatos desde roadmap"
        description="Accion explicita: preview no escribe backlog oficial; commit crea items persistidos."
        action={
          <Button
            disabled={disabled}
            loading={previewing}
            onClick={onPreview}
            variant="primary"
          >
            Importar candidatos desde roadmap
          </Button>
        }
      />
      <CardBody>
        <div className={styles.importSummary}>
          <span>Roadmap activo</span>
          <strong>{activeRoadmapTitle ?? "No hay roadmap activo"}</strong>
        </div>
        {preview ? (
          <BacklogPreview
            committing={committing}
            onCommit={onCommit}
            preview={preview}
          />
        ) : null}
      </CardBody>
    </Card>
  );
}
