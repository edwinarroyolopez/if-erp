import { useEffect, useId, useMemo, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { TextInput } from "@/components/forms/text-input";
import { InflightIcon } from "@/lib/design-system/icons";
import { getStatusTone } from "@/lib/domain/status-tone";
import type { AccessUser } from "@/services/api/api-contracts";
import { getUserInitials } from "./access-page.utils";
import styles from "./AccessPage.module.css";

type UserComboboxProps = {
  loading: boolean;
  error: string | null;
  options: AccessUser[];
  selectedUser: AccessUser | null;
  onSearch: (value: string) => void;
  onSelect: (user: AccessUser) => void;
};

export function UserCombobox({ error, loading, onSearch, onSelect, options, selectedUser }: UserComboboxProps) {
  const baseId = useId().replace(/:/g, "");
  const [inputValue, setInputValue] = useState(selectedUser?.displayName ?? "");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      onSearch(inputValue);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [inputValue, onSearch]);

  const resolvedActiveIndex = options[activeIndex] ? activeIndex : 0;
  const activeOptionId = open && options[resolvedActiveIndex] ? `${baseId}-option-${options[resolvedActiveIndex].id}` : undefined;
  const hasOptions = options.length > 0;
  const shouldShowPanel = open && (loading || Boolean(error) || hasOptions || inputValue.trim().length > 0);
  const selectedUserId = selectedUser?.id;
  const emptyMessage = useMemo(() => {
    if (loading) {
      return "Buscando personas...";
    }

    if (error) {
      return error;
    }

    if (inputValue.trim()) {
      return "No encontramos personas con ese criterio.";
    }

    return "Escribe un nombre o correo para buscar personas.";
  }, [error, inputValue, loading]);

  return (
    <div className={styles.combobox}>
      <div className={styles.comboboxInputWrap}>
        <TextInput
          aria-activedescendant={activeOptionId}
          aria-autocomplete="list"
          aria-controls={`${baseId}-listbox`}
          aria-expanded={shouldShowPanel}
          className={styles.comboboxInput}
          loading={loading}
          onBlur={() => {
            window.setTimeout(() => setOpen(false), 120);
          }}
          onChange={(event) => {
            setInputValue(event.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              if (!hasOptions) {
                return;
              }

              event.preventDefault();
              setOpen(true);
              setActiveIndex((current) => (current + 1) % Math.max(options.length, 1));
            }

            if (event.key === "ArrowUp") {
              if (!hasOptions) {
                return;
              }

              event.preventDefault();
              setOpen(true);
              setActiveIndex((current) => (current - 1 + Math.max(options.length, 1)) % Math.max(options.length, 1));
            }

            if (event.key === "Enter" && options[resolvedActiveIndex]) {
              event.preventDefault();
              const user = options[resolvedActiveIndex];
              onSelect(user);
              setInputValue(user.displayName);
              setOpen(false);
            }

            if (event.key === "Escape") {
              event.preventDefault();
              setOpen(false);
            }
          }}
          placeholder="Buscar por nombre o correo"
          role="combobox"
          value={inputValue}
        />
        <span className={styles.comboboxIndicator}>
          <InflightIcon name="search" size={16} />
        </span>
      </div>

      {shouldShowPanel ? (
        <div className={styles.comboboxPanel} id={`${baseId}-listbox`} role="listbox">
          {options.length === 0 || error ? (
            <div className={styles.comboboxEmpty}>{emptyMessage}</div>
          ) : (
            options.map((user, index) => (
              <button
                aria-selected={selectedUserId === user.id}
                className={styles.comboboxOption}
                data-active={resolvedActiveIndex === index}
                id={`${baseId}-option-${user.id}`}
                key={user.id}
                onClick={() => {
                  onSelect(user);
                  setInputValue(user.displayName);
                  setOpen(false);
                }}
                onMouseDown={(event) => event.preventDefault()}
                role="option"
                type="button"
              >
                <Avatar initials={getUserInitials(user.displayName)} title={user.displayName} />
                <span className={styles.comboboxOptionMeta}>
                  <strong>{user.displayName}</strong>
                  <p>{user.email}</p>
                </span>
                <Badge tone={getStatusTone(user.status)}>{user.status}</Badge>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
