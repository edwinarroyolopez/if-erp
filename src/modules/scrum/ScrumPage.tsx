"use client";

import { useState } from "react";
import { CreateScrumCardModal } from "@/components/scrum/create-scrum-card-modal/CreateScrumCardModal";
import { ProjectSelector } from "@/components/scrum/project-selector/ProjectSelector";
import { ScrumBoardEmptyState } from "@/components/scrum/scrum-board-empty-state/ScrumBoardEmptyState";
import { ScrumBoardToolbar } from "@/components/scrum/scrum-board-toolbar/ScrumBoardToolbar";
import { ScrumBoard } from "@/components/scrum/scrum-board/ScrumBoard";
import { ScrumStats } from "@/components/scrum/scrum-stats/ScrumStats";
import { InlineFeedback } from "@/components/feedback/inline-feedback";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { useLocalScrumBoardState } from "./useLocalScrumBoardState";
import styles from "./ScrumPage.module.css";

export function ScrumPage() {
  const [feedback, setFeedback] = useState<{
    title: string;
    text: string;
    tone: "info" | "success" | "warning" | "danger";
  } | null>(null);
  const {
    columns,
    createCard,
    createModalOpen,
    closeCreateModal,
    moveCard,
    openCreateModal,
    projectCards,
    projects,
    selectedProject,
    selectedProjectId,
    setSelectedProjectId,
    stats,
  } = useLocalScrumBoardState();

  return (
    <Card>
      <CardHeader description="[LOCAL_ONLY] Persistencia local clara mientras el backlog ERP no tiene contrato backend propio." title="Scrum" />
      <CardBody className={styles.body}>
        <InlineFeedback
          title="Persistencia local solamente"
          description="Este board no escribe en el ERP ni usa localStorage como persistencia operativa oficial fuera de esta ruta local-only."
          tone="warning"
        />

        {feedback ? <InlineFeedback title={feedback.title} description={feedback.text} tone={feedback.tone} /> : null}

        <ProjectSelector onChange={setSelectedProjectId} projects={projects} value={selectedProjectId} />

        {selectedProject ? (
          <>
            <ScrumBoardToolbar onCreateClick={openCreateModal} project={selectedProject} totalCards={projectCards.length} />
            <ScrumStats items={stats} />
            {projectCards.length === 0 ? (
              <ScrumBoardEmptyState
                description="Empieza creando la primera card del proyecto seleccionado."
                primaryAction={
                  <Button onClick={openCreateModal} variant="primary">
                    Crear card
                  </Button>
                }
                title="No hay cards en este proyecto"
              />
            ) : (
              <ScrumBoard
                columns={columns}
                onAction={(result) => {
                  setFeedback({
                    title: result.title,
                    text: result.text,
                    tone: result.tone,
                  });
                }}
                onMoveCard={moveCard}
              />
            )}
          </>
        ) : null}

        <CreateScrumCardModal
          onCreate={(input) => {
            const result = createCard(input);
            setFeedback({
              title: result.title,
              text: result.text,
              tone: result.tone,
            });
          }}
          onOpenChange={(open) => {
            if (open) {
              openCreateModal();
              return;
            }

            closeCreateModal();
          }}
          open={createModalOpen}
          project={selectedProject}
        />
      </CardBody>
    </Card>
  );
}
