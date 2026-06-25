import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProjectDocumentPage } from "@/services/api/api-contracts";
import { DocumentStatusBadge } from "./DocumentStatusBadge";
import { VersionBadge } from "./VersionBadge";
import styles from "./ProjectDocumentationPage.module.css";

type DocumentIndexProps = {
  pages: ProjectDocumentPage[];
  selectedPageId?: string;
  onSelect(pageId: string): void;
  onCreate(): void;
  onImport(): void;
  onMove(pageId: string, direction: "up" | "down"): void;
  reordering: boolean;
};

export function DocumentIndex({ onCreate, onImport, onMove, onSelect, pages, reordering, selectedPageId }: DocumentIndexProps) {
  return (
    <aside className={styles.indexPanel}>
      <div className={styles.panelHeaderRow}>
        <div>
          <h2 className={styles.panelTitle}>Índice</h2>
          <p className={styles.panelDescription}>{pages.length} páginas</p>
        </div>
        <Button onClick={onCreate} size="sm" variant="primary">Nueva página</Button>
      </div>
      {pages.length === 0 ? (
        <EmptyState
          compact
          description="Todavía no hay contenido para ordenar. Crea una página manual o importa un JSON validado."
          primaryAction={<Button onClick={onCreate} size="sm" variant="primary">Crear página</Button>}
          secondaryAction={<Button onClick={onImport} size="sm">Importar con IA</Button>}
          title="Sin páginas en el índice"
          variant="documents"
        />
      ) : (
        <ol className={styles.pageList}>
          {pages.map((page, index) => (
            <li className={styles.pageListItem} key={page.id}>
              <button
                aria-current={selectedPageId === page.id ? "page" : undefined}
                className={styles.pageButton}
                onClick={() => onSelect(page.id)}
                type="button"
              >
                <span className={styles.pageButtonTitle}>{page.title}</span>
                <span className={styles.pageButtonMeta}>{page.slug}</span>
                <span className={styles.pageButtonBadges}>
                  <DocumentStatusBadge status={page.status} />
                  <VersionBadge version={page.version} />
                </span>
              </button>
              <div className={styles.reorderControls}>
                <Button disabled={index === 0 || reordering} onClick={() => onMove(page.id, "up")} size="sm" variant="ghost">Subir</Button>
                <Button disabled={index === pages.length - 1 || reordering} onClick={() => onMove(page.id, "down")} size="sm" variant="ghost">Bajar</Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
