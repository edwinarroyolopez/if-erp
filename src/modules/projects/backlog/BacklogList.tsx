import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { ReactNode } from "react";
import type {
  ProjectBacklogItem,
  ProjectMembership,
  ProjectSprint,
} from "@/services/api/api-contracts";
import { BacklogItemCard, type BacklogViewMode } from "./BacklogItemCard";
import styles from "./ProjectBacklogPage.module.css";

export function BacklogList({
  assignableMembers,
  canDragToSprint,
  items,
  onArchive,
  onMoveDown,
  onMoveUp,
  onUpdate,
  planningSprints,
  viewMode,
}: {
  assignableMembers: ProjectMembership[];
  canDragToSprint: boolean;
  items: ProjectBacklogItem[];
  onArchive(item: ProjectBacklogItem): void;
  onMoveDown(item: ProjectBacklogItem): void;
  onMoveUp(item: ProjectBacklogItem): void;
  onUpdate(
    item: ProjectBacklogItem,
    payload: Record<string, unknown>,
    sprintId?: string,
  ): void;
  planningSprints: ProjectSprint[];
  viewMode: BacklogViewMode;
}) {
  const groups = groupItems(items);
  if (items.length === 0) {
    return <p className={styles.emptyText}>No hay items con estos filtros.</p>;
  }
  return (
    <div className={styles.backlogList} aria-label="Backlog agrupado" data-view={viewMode}>
      {groups.map((group) => (
        <section className={styles.group} data-view={viewMode} key={group.key}>
          <header>
            <p>{group.milestoneTitle}</p>
            <h3>{group.epicTitle}</h3>
            <span>{group.items.length} items</span>
          </header>
          <div className={styles.cardStack} data-view={viewMode}>
            {group.items.map((item) => (
              <DraggableBacklogItem
                disabled={!canDragToSprint}
                item={item}
                key={`${item.id}-${item.version}`}
              >
                <BacklogItemCard
                  assignableMembers={assignableMembers}
                  item={item}
                  onArchive={onArchive}
                  onMoveDown={onMoveDown}
                  onMoveUp={onMoveUp}
                  onUpdate={onUpdate}
                  planningSprints={planningSprints}
                  viewMode={viewMode}
                />
              </DraggableBacklogItem>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function DraggableBacklogItem({
  children,
  disabled,
  item,
}: {
  children: ReactNode;
  disabled: boolean;
  item: ProjectBacklogItem;
}) {
  const { listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: item.id,
      data: { type: "backlog-item", itemId: item.id },
      disabled,
    });

  return (
    <div
      className={styles.draggableBacklogItem}
      data-dragging={isDragging}
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      {...listeners}
    >
      {children}
    </div>
  );
}

function groupItems(items: ProjectBacklogItem[]) {
  const grouped = new Map<
    string,
    {
      key: string;
      milestoneTitle: string;
      epicTitle: string;
      items: ProjectBacklogItem[];
    }
  >();
  for (const item of items) {
    const key = `${item.milestoneKey}:${item.epicKey}`;
    const existing = grouped.get(key);
    const group: {
      key: string;
      milestoneTitle: string;
      epicTitle: string;
      items: ProjectBacklogItem[];
    } = existing ?? {
      key,
      milestoneTitle: item.milestoneTitle,
      epicTitle: item.epicTitle,
      items: [],
    };
    group.items.push(item);
    grouped.set(key, group);
  }
  return Array.from(grouped.values()).map((group) => ({
    ...group,
    items: group.items.sort((left, right) => left.order - right.order),
  }));
}
