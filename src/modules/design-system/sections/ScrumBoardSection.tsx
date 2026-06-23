import { CreateScrumCardModal } from "@/components/scrum/create-scrum-card-modal";
import { ProjectSelector } from "@/components/scrum/project-selector";
import { ScrumBoard } from "@/components/scrum/scrum-board";
import { ScrumBoardEmptyState } from "@/components/scrum/scrum-board-empty-state";
import { ScrumBoardToolbar } from "@/components/scrum/scrum-board-toolbar";
import { ScrumStats } from "@/components/scrum/scrum-stats";
import { SCRUM_STATUS_OPTIONS } from "@/components/scrum/types";
import { Button } from "@/components/ui/button";
import { useScrumBoardState } from "@/modules/design-system/hooks/useScrumBoardState";
import styles from "../DesignSystemPage.module.css";

type ScrumBoardSectionProps = {
  onShowToast: (title: string, text: string) => void;
};

export function ScrumBoardSection({ onShowToast }: ScrumBoardSectionProps) {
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
    setSelectedProjectId,
    stats,
  } = useScrumBoardState();

  if (!selectedProject) {
    return null;
  }

  return (
    <section className={styles.section} id="scrum-board">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>Scrum Board</div>
          <h2 className={styles.sectionTitle}>Tablero funcional por proyecto con estado local</h2>
          <p className={styles.sectionDescription}>Cada proyecto mantiene su propio backlog. No hay backend, no hay Zustand y no hay drag and drop: solo estado local claro, reusable y demostrable.</p>
        </div>
      </div>

      <div className={styles.sectionStack}>
        <ProjectSelector onChange={setSelectedProjectId} projects={projects} value={selectedProjectId} />
        <ScrumBoardToolbar onCreateClick={openCreateModal} project={selectedProject} totalCards={projectCards.length} />
        <ScrumStats items={stats} />

        {projectCards.length ? (
          <ScrumBoard
            columns={columns}
            onStatusChange={(cardId, status) => {
              const nextCard = moveCard(cardId, status);
              if (!nextCard) {
                return;
              }

              const label = SCRUM_STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
              onShowToast("Card movida", `${nextCard.title} ahora esta en ${label}.`);
            }}
          />
        ) : (
          <ScrumBoardEmptyState
            description="Empieza agregando la primera card de este proyecto para poblar backlog, estados y metricas del board."
            primaryAction={<Button onClick={openCreateModal} variant="primary">Crear primera card</Button>}
            secondaryAction={<Button onClick={() => setSelectedProjectId(projects[0]?.id ?? selectedProjectId)} variant="ghost">Ir al proyecto principal</Button>}
            title={`No hay cards en ${selectedProject.name}`}
          />
        )}
      </div>

      <CreateScrumCardModal
        onCreate={(input) => {
          const nextCard = createCard(input);
          if (!nextCard) {
            return;
          }

          onShowToast("Card creada", `${nextCard.title} fue agregada al proyecto ${selectedProject.name}.`);
        }}
        onOpenChange={(open) => {
          if (open) {
            openCreateModal();
          } else {
            closeCreateModal();
          }
        }}
        onValidationError={(message) => onShowToast("Validacion requerida", message)}
        open={createModalOpen}
        project={selectedProject}
      />
    </section>
  );
}
