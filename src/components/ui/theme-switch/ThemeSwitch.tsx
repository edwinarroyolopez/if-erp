import { InflightIcon } from "@/lib/design-system/icons";
import styles from "./ThemeSwitch.module.css";

type ThemeSwitchProps = {
  theme: "light" | "dark";
  onChange: (theme: "light" | "dark") => void;
};

export function ThemeSwitch({ onChange, theme }: ThemeSwitchProps) {
  return (
    <div aria-label="Cambiar tema" className={styles.themeSwitch} role="group">
      <button
        aria-label="Activar tema claro"
        aria-pressed={theme === "light"}
        className={styles.themeButton}
        data-active={theme === "light"}
        onClick={() => onChange("light")}
        title="Tema claro"
        type="button"
      >
        <InflightIcon name="sun" size={17} />
      </button>
      <button
        aria-label="Activar tema oscuro"
        aria-pressed={theme === "dark"}
        className={styles.themeButton}
        data-active={theme === "dark"}
        onClick={() => onChange("dark")}
        title="Tema oscuro"
        type="button"
      >
        <InflightIcon name="moon" size={17} />
      </button>
    </div>
  );
}
