import { InflightIcon } from "@/lib/design-system/icons";
import styles from "./SearchField.module.css";

export type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  fullWidth?: boolean;
};

export function SearchField({ fullWidth = false, onChange, onSubmit, placeholder, value }: SearchFieldProps) {
  return (
    <label className={styles.searchWrap} data-full-width={fullWidth}>
      <InflightIcon name="search" size={16} />
      <input
        aria-label={placeholder}
        className={styles.searchInput}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        value={value}
      />
    </label>
  );
}
