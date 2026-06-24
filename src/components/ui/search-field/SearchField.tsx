import { InflightIcon } from "@/lib/design-system/icons";
import styles from "./SearchField.module.css";

export type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  fullWidth?: boolean;
  label?: string;
  disabled?: boolean;
};

export function SearchField({ disabled = false, fullWidth = false, label, onChange, onSubmit, placeholder, value }: SearchFieldProps) {
  return (
    <label className={styles.searchWrap} data-disabled={disabled} data-full-width={fullWidth}>
      <InflightIcon name="search" size={16} />
      <input
        aria-label={label ?? placeholder}
        className={styles.searchInput}
        disabled={disabled}
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        spellCheck={false}
        type="search"
        value={value}
      />
    </label>
  );
}
