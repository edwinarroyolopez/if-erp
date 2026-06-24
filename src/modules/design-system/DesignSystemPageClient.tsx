"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Toast } from "@/components/feedback/toast";
import { BrandBlock } from "@/components/layout/brand-block";
import { EntityChip } from "@/components/layout/entity-chip";
import { Avatar } from "@/components/ui/avatar";
import { IconButton } from "@/components/ui/icon-button";
import { SearchField } from "@/components/ui/search-field";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { InflightIcon } from "@/lib/design-system/icons";
import { designSystemNavigationItems, navigationGroups } from "@/modules/design-system/data/designSystemNavigation";
import { useScrollSpy } from "@/modules/design-system/hooks/useScrollSpy";
import { useThemePreference } from "@/modules/design-system/hooks/useThemePreference";
import { AssessmentSection } from "@/modules/design-system/sections/AssessmentSection";
import { DataDisplaySection } from "@/modules/design-system/sections/DataDisplaySection";
import { DragAndDropSection } from "@/modules/design-system/sections/DragAndDropSection";
import { EmptyStatesSection } from "@/modules/design-system/sections/EmptyStatesSection";
import { EventsAiSection } from "@/modules/design-system/sections/EventsAiSection";
import { FeedbackSection } from "@/modules/design-system/sections/FeedbackSection";
import { FormsSection } from "@/modules/design-system/sections/FormsSection";
import { FoundationsSection } from "@/modules/design-system/sections/FoundationsSection";
import { InteractionSection } from "@/modules/design-system/sections/InteractionSection";
import { KanbanSettingsSection } from "@/modules/design-system/sections/KanbanSettingsSection";
import { ListsSection } from "@/modules/design-system/sections/ListsSection";
import { ModalsSection } from "@/modules/design-system/sections/ModalsSection";
import { OverviewSection } from "@/modules/design-system/sections/OverviewSection";
import { ShellSection } from "@/modules/design-system/sections/ShellSection";
import { ScrumBoardSection } from "@/modules/design-system/sections/ScrumBoardSection";
import { TechnicalSection } from "@/modules/design-system/sections/TechnicalSection";
import styles from "./DesignSystemPage.module.css";

type ToastState = {
  open: boolean;
  title: string;
  text: string;
  tone: "info" | "success" | "warning" | "danger";
};

const navigationIds = designSystemNavigationItems.map((item) => item.id);

export function DesignSystemPageClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>({ open: false, title: "Listo", text: "Accion completada.", tone: "info" });
  const { setTheme, theme } = useThemePreference();
  const activeSectionId = useScrollSpy(navigationIds);
  const activeItem = designSystemNavigationItems.find((item) => item.id === activeSectionId) ?? designSystemNavigationItems[0];
  const drawerRef = useRef<HTMLElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const groupedNavigation = useMemo(
    () => navigationGroups.map((group) => ({ group, items: designSystemNavigationItems.filter((item) => item.group === group) })),
    [],
  );

  const showToast = (title: string, text: string, tone: ToastState["tone"] = "info") => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    setToast({ open: true, title, text, tone });
    timeoutRef.current = window.setTimeout(() => setToast((current) => ({ ...current, open: false })), 3200);
  };

  const navigateToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) {
      return;
    }

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.history.replaceState(null, "", `#${id}`);
    target.setAttribute("tabindex", "-1");
    target.scrollIntoView({ behavior, block: "start" });
    target.focus({ preventScroll: true });
    setMobileNavOpen(false);
  }, []);

  const handleSearchSubmit = () => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      showToast("Busqueda vacia", "Escribe una seccion, patron o componente para navegar.");
      return;
    }

    const match = designSystemNavigationItems.find((item) => item.label.toLowerCase().includes(query) || item.keywords.some((keyword) => keyword.includes(query)));

    if (!match) {
      showToast("Sin coincidencias", "Prueba “modal”, “scrum”, “kanban”, “brand” o “roadmap”.");
      return;
    }

    navigateToSection(match.id);
    showToast("Seccion encontrada", `${match.label} lista para revisar.`);
  };

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && navigationIds.includes(hash)) {
      window.setTimeout(() => navigateToSection(hash), 0);
    }
  }, [navigateToSection]);

  useEffect(() => {
    if (!mobileNavOpen) {
      if (previousFocusRef.current) {
        previousFocusRef.current.focus();
      }
      return;
    }

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const drawer = drawerRef.current;
    const focusables = drawer?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    focusables?.[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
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
  }, [mobileNavOpen]);

  useEffect(() => () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        {mobileNavOpen ? <button aria-label="Cerrar navegacion" className={styles.mobileBackdrop} onClick={() => setMobileNavOpen(false)} type="button" /> : null}

        <aside aria-label="Design system navigation" className={styles.sidebar} data-open={mobileNavOpen} id="design-system-nav" ref={drawerRef}>
          <div className={styles.sidebarHeader}>
            <BrandBlock subtitle="Public Design System" />
          </div>
          <nav className={styles.sidebarNav}>
            {groupedNavigation.map(({ group, items }) => (
              <div className={styles.navGroup} key={group}>
                <div className={styles.navLabel}>{group.replaceAll("_", " ")}</div>
                {items.map((item) => (
                  <a
                    aria-current={item.id === activeSectionId ? "location" : undefined}
                    className={styles.navLink}
                    data-active={item.id === activeSectionId}
                    data-priority={item.priority}
                    href={`#${item.id}`}
                    key={item.id}
                    onClick={(event) => {
                      event.preventDefault();
                      navigateToSection(item.id);
                    }}
                  >
                    <InflightIcon name={pickIcon(item.id)} size={18} />
                    <span>{item.label}</span>
                    {item.count ? <span className={styles.navCount}>{item.count}</span> : null}
                  </a>
                ))}
              </div>
            ))}
          </nav>
          <div className={styles.sidebarFooter}>
            <EntityChip />
          </div>
        </aside>

        <div className={styles.main}>
          <header className={styles.topbar}>
            <IconButton aria-controls="design-system-nav" aria-expanded={mobileNavOpen} aria-label={mobileNavOpen ? "Cerrar menu" : "Abrir menu"} className={styles.menuButton} onClick={() => setMobileNavOpen((current) => !current)}>
              <InflightIcon name="menu" size={19} />
            </IconButton>

            <div className={styles.breadcrumb}>
              <small className={styles.breadcrumbLabel}>InflightOS / {activeItem.group.replaceAll("_", " ")}</small>
              <strong className={styles.breadcrumbTitle}>{activeItem.label}</strong>
            </div>

            <div className={styles.topActions}>
              <SearchField onChange={setSearchQuery} onSubmit={handleSearchSubmit} placeholder="Buscar seccion, patron o componente…" value={searchQuery} />
              <ThemeSwitch onChange={setTheme} theme={theme} />
              <IconButton aria-label="Notificaciones"><InflightIcon name="bell" size={18} /></IconButton>
              <Avatar initials="EA" title="Edwin Arroyo" />
            </div>
          </header>

          <div className={styles.content}>
            <div className={styles.contentInner}>
              <OverviewSection onNavigate={navigateToSection} />
              <FoundationsSection onThemeChange={setTheme} theme={theme} />
              <InteractionSection />
              <ShellSection onSearchChange={setSearchQuery} onSearchSubmit={handleSearchSubmit} onThemeChange={setTheme} searchQuery={searchQuery} theme={theme} />
              <FormsSection />
              <ModalsSection onShowToast={showToast} />
              <EmptyStatesSection />
              <ListsSection />
              <DataDisplaySection />
              <AssessmentSection />
              <TechnicalSection onShowToast={showToast} />
              <EventsAiSection />
              <KanbanSettingsSection onThemeChange={setTheme} theme={theme} />
              <DragAndDropSection />
              <ScrumBoardSection onShowToast={showToast} />
              <FeedbackSection onShowToast={showToast} />
            </div>
          </div>
        </div>
      </div>

      <Toast open={toast.open} text={toast.text} title={toast.title} tone={toast.tone} />
    </main>
  );
}

function pickIcon(id: string) {
  switch (id) {
    case "overview":
    case "metrics":
      return "grid" as const;
    case "motion-language":
      return "flight" as const;
    case "foundations":
    case "brand":
    case "settings":
      return "settings" as const;
    case "interaction-states":
    case "feedback-states":
    case "reduced-motion":
      return "event" as const;
    case "buttons":
    case "technical-simulator":
      return "test" as const;
    case "badges":
      return "event" as const;
    case "cards":
    case "tables-progress":
      return "project" as const;
    case "navigation":
    case "app-shell":
      return "road" as const;
    case "form-primitives":
    case "inputs":
    case "textareas":
    case "selects":
    case "selection-controls":
      return "test" as const;
    case "lists":
    case "operational-rows":
      return "data" as const;
    case "modals":
      return "copy" as const;
    case "empty-states":
      return "search" as const;
    case "assessment-components":
    case "roadmap":
      return "road" as const;
    case "architecture-diagram":
      return "arch" as const;
    case "flow":
      return "flight" as const;
    case "data-model":
      return "data" as const;
    case "code-preview":
      return "copy" as const;
    case "events":
      return "event" as const;
    case "ai-cards":
      return "ai" as const;
    case "kanban":
    case "drag-and-drop":
    case "scrum-board":
      return "users" as const;
    case "responsive-behavior":
      return "image" as const;
    default:
      return "grid" as const;
  }
}
