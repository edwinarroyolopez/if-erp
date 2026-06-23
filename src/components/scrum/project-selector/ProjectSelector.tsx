import type { ScrumProject } from "@/components/scrum/types";
import { cn } from "@/lib/design-system/utils";
import styles from "./ProjectSelector.module.css";

type ProjectSelectorProps = {
  projects: ScrumProject[];
  value: string;
  onChange: (projectId: string) => void;
};

export function ProjectSelector({ onChange, projects, value }: ProjectSelectorProps) {
  return (
    <div aria-label="Seleccionar proyecto" className={styles.selector} role="group">
      {projects.map((project) => {
        const active = project.id === value;

        return (
          <button
            aria-pressed={active}
            className={cn(styles.projectButton, active && styles.active)}
            key={project.id}
            onClick={() => onChange(project.id)}
            type="button"
          >
            <span className={styles.name}>{project.name}</span>
            <span className={styles.meta}>{[project.client, project.phase].filter(Boolean).join(" · ")}</span>
          </button>
        );
      })}
    </div>
  );
}
