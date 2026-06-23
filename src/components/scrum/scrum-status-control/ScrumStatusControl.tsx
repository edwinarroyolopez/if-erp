import type { ScrumStatus, ScrumStatusOption } from "@/components/scrum/types";
import { SCRUM_STATUS_OPTIONS } from "@/components/scrum/types";
import styles from "./ScrumStatusControl.module.css";

type ScrumStatusControlProps = {
  value: ScrumStatus;
  onChange: (value: ScrumStatus) => void;
  options?: ScrumStatusOption[];
  label?: string;
};

export function ScrumStatusControl({ label = "Cambiar estado", onChange, options = SCRUM_STATUS_OPTIONS, value }: ScrumStatusControlProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select className={styles.select} onChange={(event) => onChange(event.target.value as ScrumStatus)} value={value}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
