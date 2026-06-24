"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrandBlock } from "@/components/layout/brand-block";
import { SelectField } from "@/components/forms/select-field";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { InflightIcon } from "@/lib/design-system/icons";
import { useThemePreference } from "@/lib/theme/use-theme-preference";
import { getVisibleNavigationGroups } from "@/components/navigation/navigation-registry";
import { useAccessibleOrganizations, useActivateOrganizationMutation } from "@/modules/organizations/organizations.hooks";
import { useLogoutMutation } from "@/modules/auth/auth.hooks";
import { useShellStore } from "@/stores/shell.store";
import { ReadOnlySessionBanner } from "./ReadOnlySessionBanner";
import styles from "./AppShell.module.css";

type AppShellProps = {
  children: ReactNode;
  capabilities: string[];
  activeOrganizationId?: string | null;
  readOnly: boolean;
  userDisplayName: string;
  userInitials: string;
};

export function AppShell({
  children,
  capabilities,
  activeOrganizationId,
  readOnly,
  userDisplayName,
  userInitials,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const drawerRef = useRef<HTMLElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const groups = useMemo(() => getVisibleNavigationGroups(capabilities), [capabilities]);
  const { theme, setTheme } = useThemePreference();
  const mobileNavigationOpen = useShellStore((state) => state.mobileNavigationOpen);
  const setMobileNavigationOpen = useShellStore((state) => state.setMobileNavigationOpen);
  const closeMobileNavigation = useShellStore((state) => state.closeMobileNavigation);
  const organizationsQuery = useAccessibleOrganizations(true);
  const activateOrganizationMutation = useActivateOrganizationMutation();
  const logoutMutation = useLogoutMutation();
  const resolvedOrganizationName = organizationsQuery.data?.items.find((organization) => organization.id === activeOrganizationId)?.name ?? activeOrganizationId ?? "Sin organizacion activa";

  useEffect(() => {
    if (!mobileNavigationOpen) {
      previousFocusRef.current?.focus();
      return;
    }

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const drawer = drawerRef.current;
    const focusables = drawer?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    focusables?.[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobileNavigation();
        return;
      }

      if (event.key !== "Tab" || !focusables?.length) {
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeMobileNavigation, mobileNavigationOpen]);

  return (
    <div className={styles.shell}>
      {mobileNavigationOpen ? <button aria-label="Cerrar navegacion" className={styles.backdrop} onClick={closeMobileNavigation} type="button" /> : null}

      <aside aria-label="Navegacion principal" className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <BrandBlock subtitle="Operational ERP" />
        </div>
        <nav className={styles.navigation}>
          {groups.map((group) => (
            <div className={styles.group} key={group.id}>
              <p className={styles.groupLabel}>{group.label}</p>
              {group.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);

                return (
                  <Link aria-current={active ? "page" : undefined} className={styles.link} data-active={active} href={item.href} key={item.id}>
                    <InflightIcon name={item.icon} size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <aside aria-hidden={!mobileNavigationOpen} aria-label="Navegacion principal" className={styles.mobileDrawer} data-open={mobileNavigationOpen} id="app-shell-navigation" ref={drawerRef}>
        <div className={styles.sidebarHeader}>
          <BrandBlock subtitle="Operational ERP" />
        </div>
        <nav className={styles.navigation}>
          {groups.map((group) => (
            <div className={styles.group} key={group.id}>
              <p className={styles.groupLabel}>{group.label}</p>
              {group.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);

                return (
                  <Link aria-current={active ? "page" : undefined} className={styles.link} data-active={active} href={item.href} key={item.id} onClick={closeMobileNavigation}>
                    <InflightIcon name={item.icon} size={18} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarLead}>
            <IconButton aria-controls="app-shell-navigation" aria-expanded={mobileNavigationOpen} aria-label={mobileNavigationOpen ? "Cerrar navegacion" : "Abrir navegacion"} className={styles.menuButton} onClick={() => setMobileNavigationOpen(!mobileNavigationOpen)}>
              <InflightIcon name="menu" size={18} />
            </IconButton>
            <div>
              <p className={styles.eyebrow}>InflightOS</p>
              <strong className={styles.organization}>{resolvedOrganizationName}</strong>
            </div>
          </div>

          <div className={styles.topbarActions}>
            {organizationsQuery.data && organizationsQuery.data.items.length > 1 ? (
              <div className={styles.organizationControl}>
                <SelectField
                  aria-label="Cambiar organizacion activa"
                  disabled={activateOrganizationMutation.isPending}
                  onChange={(event) => {
                    const nextOrganizationId = event.target.value;
                    if (!nextOrganizationId || nextOrganizationId === activeOrganizationId) {
                      return;
                    }

                    activateOrganizationMutation.mutate(nextOrganizationId, {
                      onSuccess: () => {
                        router.refresh();
                      },
                    });
                  }}
                  value={activeOrganizationId ?? ""}
                >
                  {organizationsQuery.data.items.map((organization) => (
                    <option key={organization.id} value={organization.id}>
                      {organization.name}
                    </option>
                  ))}
                </SelectField>
              </div>
            ) : null}
            <ThemeSwitch onChange={setTheme} theme={theme} />
            <Avatar initials={userInitials} title={userDisplayName} />
            <Button
              disabled={logoutMutation.isPending}
              onClick={() => {
                logoutMutation.mutate(undefined, {
                  onSettled: () => {
                    router.replace("/login");
                  },
                });
              }}
              variant="ghost"
            >
              Cerrar sesion
            </Button>
          </div>
        </header>

        <main className={styles.content}>
          <div className={styles.contentInner}>
            {readOnly ? <ReadOnlySessionBanner /> : null}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
