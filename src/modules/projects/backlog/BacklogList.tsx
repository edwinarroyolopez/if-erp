import type { ProjectBacklogItem } from "@/services/api/api-contracts";
import { BacklogItemCard } from "./BacklogItemCard";
import styles from "./ProjectBacklogPage.module.css";

export function BacklogList({
  items,
  onArchive,
  onMoveDown,
  onMoveUp,
  onUpdate,
}: {
  items: ProjectBacklogItem[];
  onArchive(item: ProjectBacklogItem): void;
  onMoveDown(item: ProjectBacklogItem): void;
  onMoveUp(item: ProjectBacklogItem): void;
  onUpdate(item: ProjectBacklogItem, payload: Record<string, unknown>): void;
}) {
  const groups = groupItems(items);
  if (items.length === 0) {
    return <p className={styles.emptyText}>No hay items con estos filtros.</p>;
  }
  return (
    <div className={styles.backlogList} aria-label="Backlog agrupado">
      {groups.map((group) => (
        <section className={styles.group} key={group.key}>
          <header>
            <p>{group.milestoneTitle}</p>
            <h3>{group.epicTitle}</h3>
            <span>{group.items.length} items</span>
          </header>
          <div className={styles.cardStack}>
            {group.items.map((item) => (
              <BacklogItemCard
                item={item}
                key={item.id}
                onArchive={onArchive}
                onMoveDown={onMoveDown}
                onMoveUp={onMoveUp}
                onUpdate={onUpdate}
              />
            ))}
          </div>
        </section>
      ))}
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
