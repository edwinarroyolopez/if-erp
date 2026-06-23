import { useState } from "react";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { CreateScrumCardModal } from "@/components/scrum/create-scrum-card-modal";
import { ProjectSelector } from "@/components/scrum/project-selector";
import { ScrumBoard } from "@/components/scrum/scrum-board";
import { ScrumBoardEmptyState } from "@/components/scrum/scrum-board-empty-state";
import { ScrumBoardToolbar } from "@/components/scrum/scrum-board-toolbar";
import { ScrumStats } from "@/components/scrum/scrum-stats";
import { Button } from "@/components/ui/button";
import type { ScrumActionResult } from "@/modules/design-system/hooks/useScrumBoardState";
import { useScrumBoardState } from "@/modules/design-system/hooks/useScrumBoardState";
import styles from "../DesignSystemPage.module.css";

type ScrumBoardSectionProps = {
  onShowToast: (title: string, text: string, tone?: "info" | "success" | "warning" | "danger") => void;
};

export function ScrumBoardSection({ onShowToast }: ScrumBoardSectionProps) {
  const [boardFeedback, setBoardFeedback] = useState<ScrumActionResult | null>(null);
  const {
    closeCreateModal,
    columns,
    createCard,
    createModalOpen,
    moveCard,
    openCreateModal,
    projectCards,
    projects,
    selectedProject,
    selectedProjectId,
    setSimulateNextDropError,
    setSelectedProjectId,
    simulateNextDropError,
    stats,
  } = useScrumBoardState();

  if (!selectedProject) {
    return null;
  }

  const pushFeedback = (result: ScrumActionResult) => {
    setBoardFeedback(result);
    onShowToast(result.title, result.text, result.tone);
  };

  return (
    <section className={styles.section} id="scrum-board">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>Scrum Board</div>
          <h2 className={styles.sectionTitle}>Tablero vivo por proyecto con drag-and-drop accesible</h2>
          <p className={styles.sectionDescription}>Cada proyecto mantiene backlog, orden y movimiento real por pointer, touch y teclado. El selector de estado permanece como fallback accesible, no como patron dominante.</p>
        </div>
      </div>

      <div className={styles.sectionStack}>
        <ProjectSelector onChange={setSelectedProjectId} projects={projects} value={selectedProjectId} />
        <ScrumBoardToolbar onCreateClick={openCreateModal} project={selectedProject} totalCards={projectCards.length} />
        <ScrumStats items={stats} />
        <InlineFeedback
          action={
            <Button onClick={() => setSimulateNextDropError((current) => !current)} size="sm" variant={simulateNextDropError ? "danger" : "secondary"}>
              {simulateNextDropError ? "Error armado" : "Simular error de drop"}
            </Button>
          }
          compact
          description="Pointer o touch: arrastra desde Mover. Teclado: foco en Mover, espacio para tomar y soltar, flechas para reordenar o cambiar columna, Escape para cancelar."
          title="Drag activo con fallback accesible"
          tone={simulateNextDropError ? "warning" : "info"}
        />

        {boardFeedback ? <InlineFeedback compact description={boardFeedback.text} title={boardFeedback.title} tone={boardFeedback.tone} /> : null}

        {projectCards.length ? (
          <ScrumBoard
            columns={columns}
            onAction={pushFeedback}
            onMoveCard={moveCard}
          />
        ) : (
          <ScrumBoardEmptyState
            description="Empieza agregando la primera card de este proyecto para poblar backlog, estados, conteos y reordenamiento real del board."
            primaryAction={<Button onClick={openCreateModal} variant="primary">Crear primera card</Button>}
            secondaryAction={<Button onClick={() => setSelectedProjectId(projects[0]?.id ?? selectedProjectId)} variant="ghost">Ir al proyecto principal</Button>}
            title={`No hay cards en ${selectedProject.name}`}
          />
        )}
      </div>

      <CreateScrumCardModal
        onCreate={(input) => {
          pushFeedback(createCard(input));
        }}
        onOpenChange={(open) => {
          if (open) {
            openCreateModal();
          } else {
            closeCreateModal();
          }
        }}
        onValidationError={(message) => onShowToast("Validacion requerida", message, "warning")}
        open={createModalOpen}
        project={selectedProject}
      />
    </section>
  );
}
