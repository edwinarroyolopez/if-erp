import { FormField } from "@/components/forms/form-field";
import { SelectField } from "@/components/forms/select-field";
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
    <FormField className={styles.field} label={label}>
      <SelectField onChange={(event) => onChange(event.target.value as ScrumStatus)} value={value}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
    </FormField>
  );
}
