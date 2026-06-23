import { EntityChip } from "@/components/layout/entity-chip";
import { BrandBlock } from "@/components/layout/brand-block";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { SearchField } from "@/components/ui/search-field";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { InflightIcon } from "@/lib/design-system/icons";
import styles from "../DesignSystemPage.module.css";

type ShellSectionProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onThemeChange: (theme: "light" | "dark") => void;
  theme: "light" | "dark";
};

export function ShellSection({ onSearchChange, onSearchSubmit, onThemeChange, searchQuery, theme }: ShellSectionProps) {
  return (
    <>
      <section className={styles.section} id="navigation">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Navigation</div>
            <h2 className={styles.sectionTitle}>Sidebar, topbar, breadcrumb y search</h2>
            <p className={styles.sectionDescription}>La pagina usa el shell vivo como demostracion del sistema: navegacion agrupada, topbar sticky, search contextual, theme switch y avatar.</p>
          </div>
        </div>
        <div className={styles.foundationGrid}>
          <Card>
            <CardBody className={styles.shellPreview}>
              <BrandBlock subtitle="Sidebar anatomy" />
              <div className={styles.navMiniList}>
                <span className={styles.navMiniLabel}>Prueba tecnica</span>
                <div className={styles.navMiniItem}><InflightIcon name="test" size={16} /> Command Center <span className={styles.navCount}>8</span></div>
                <div className={styles.navMiniItem}><InflightIcon name="arch" size={16} /> Arquitectura</div>
                <div className={styles.navMiniItem}><InflightIcon name="event" size={16} /> Eventos</div>
              </div>
              <EntityChip />
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Controles del topbar del prototipo" title="Topbar controls" />
            <CardBody className={styles.topbarPreview}>
              <div className={styles.breadcrumbPreview}><small>InflightOS / Design System</small><strong>Navigation</strong></div>
              <div className={styles.topbarControlRow}>
                <SearchField onChange={onSearchChange} onSubmit={onSearchSubmit} placeholder="Buscar seccion…" value={searchQuery} />
                <ThemeSwitch onChange={onThemeChange} theme={theme} />
                <IconButton aria-label="Notificaciones"><InflightIcon name="bell" size={18} /></IconButton>
                <Badge tone="info">Breadcrumb</Badge>
              </div>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="app-shell">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>App Shell</div>
            <h2 className={styles.sectionTitle}>Shell desktop-first con drawer movil</h2>
          </div>
        </div>
        <Card>
          <CardBody className={styles.shellNotes}>
            <div>
              <b>Desktop:</b> sidebar fija de `264px`, topbar sticky y contenido con max-width `1680px`.
            </div>
            <div>
              <b>Mobile:</b> menu lateral off-canvas con backdrop, Escape, restore focus y cierre al navegar.
            </div>
            <div>
              <b>Dense surfaces:</b> tablas, diagramas y kanban degradan con scroll horizontal controlado en lugar de colapsar informacion critica.
            </div>
          </CardBody>
        </Card>
      </section>
    </>
  );
}
