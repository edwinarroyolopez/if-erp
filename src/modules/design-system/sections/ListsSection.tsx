"use client";

import { useState } from "react";
import {
  List,
  ListEmptyState,
  ListHeader,
  ListItemActions,
  ListItemContent,
  ListItemDescription,
  ListItemLeading,
  ListItemMeta,
  ListItemTitle,
  ListRow,
  ListSection,
} from "@/components/lists/list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import styles from "../DesignSystemPage.module.css";

const operationalRows = [
  { id: "ops-1", title: "Mission Automation", description: "Board vivo, feedback discreto y reorder real.", meta: "Pilot release", tone: "success" as const },
  { id: "ops-2", title: "Olara Delivery", description: "Entrega coordinada con permisos, sample y handoff.", meta: "Delivery sprint", tone: "warning" as const },
  { id: "ops-3", title: "Brand Refresh", description: "Forms, lists y feedback bajo la nueva identidad.", meta: "Discovery", tone: "info" as const },
] as const;

export function ListsSection() {
  const [selectedId, setSelectedId] = useState<string>(operationalRows[0]?.id ?? "");
  const selectedIndex = Math.max(
    0,
    operationalRows.findIndex((row) => row.id === selectedId),
  );

  return (
    <>
      <section className={styles.section} id="lists">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Lists</div>
            <h2 className={styles.sectionTitle}>Filas seleccionables con lectura primaria, estado y accion</h2>
            <p className={styles.sectionDescription}>La navegacion por teclado del ejemplo vive en la surface que necesita seleccion. Las primitives solo aportan ritmo, estados y consistencia.</p>
          </div>
        </div>

        <Card>
          <CardHeader description="Arrow Up / Down cambia la seleccion activa" title="Selectable list" />
          <CardBody>
            <div
              aria-activedescendant={selectedId}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setSelectedId(operationalRows[Math.min(selectedIndex + 1, operationalRows.length - 1)]?.id ?? selectedId);
                }

                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setSelectedId(operationalRows[Math.max(selectedIndex - 1, 0)]?.id ?? selectedId);
                }
              }}
              role="listbox"
              tabIndex={0}
            >
              <List>
                {operationalRows.map((row) => (
                  <ListRow aria-label={row.title} aria-selected={selectedId === row.id} id={row.id} key={row.id} onClick={() => setSelectedId(row.id)} role="option" selected={selectedId === row.id}>
                    <ListItemLeading>
                      <Badge tone={row.tone}>{row.meta}</Badge>
                    </ListItemLeading>
                    <ListItemContent>
                      <ListItemTitle>{row.title}</ListItemTitle>
                      <ListItemDescription>{row.description}</ListItemDescription>
                    </ListItemContent>
                    <ListItemMeta>{selectedId === row.id ? "Seleccionada" : "Lista"}</ListItemMeta>
                  </ListRow>
                ))}
              </List>
            </div>
          </CardBody>
        </Card>
      </section>

      <section className={styles.section} id="operational-rows">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Operational Rows</div>
            <h2 className={styles.sectionTitle}>Leading, metadata, estado y acciones discretas</h2>
          </div>
        </div>

        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Fila operativa reusable" title="Project rows" />
            <CardBody>
              <List>
                <ListSection>
                  <ListHeader>
                    <span>Proyecto</span>
                    <span>Estado actual</span>
                  </ListHeader>
                  {operationalRows.map((row) => (
                    <ListRow key={`${row.id}-operational`} tone="operational">
                      <ListItemContent>
                        <ListItemTitle>{row.title}</ListItemTitle>
                        <ListItemDescription>{row.description}</ListItemDescription>
                      </ListItemContent>
                      <ListItemMeta>{row.meta}</ListItemMeta>
                      <ListItemActions>
                        <Badge tone={row.tone}>{row.tone}</Badge>
                        <Button size="sm" variant="ghost">Abrir</Button>
                      </ListItemActions>
                    </ListRow>
                  ))}
                </ListSection>
              </List>
            </CardBody>
          </Card>

          <Card>
            <CardHeader description="Estados de lista" title="Empty and passive states" />
            <CardBody>
              <List density="compact">
                <ListEmptyState>No hay tareas operativas pendientes para este proyecto.</ListEmptyState>
              </List>
            </CardBody>
          </Card>
        </div>
      </section>
    </>
  );
}
