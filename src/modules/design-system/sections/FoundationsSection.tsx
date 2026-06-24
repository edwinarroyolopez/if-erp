import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Swatch } from "@/components/ui/swatch";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { InflightIcon } from "@/lib/design-system/icons";
import { overviewMetrics, swatchTokens, tokenRows } from "@/modules/design-system/data/designSystemContent";
import { BrandBlock } from "@/components/layout/brand-block";
import styles from "../DesignSystemPage.module.css";

type FoundationsSectionProps = {
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
};

export function FoundationsSection({ onThemeChange, theme }: FoundationsSectionProps) {
  return (
    <>
      <section className={styles.section} id="foundations">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Foundations</div>
            <h2 className={styles.sectionTitle}>Tokens, superficies y comportamiento de tema</h2>
            <p className={styles.sectionDescription}>Los colores criticos del prototipo quedan centralizados en variables globales y aplicados tanto al shell como a los patrones tecnicos.</p>
          </div>
        </div>
        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader description="Regla principal del prototipo" title="Paleta institucional" />
            <CardBody>
              <div className={styles.swatchRow}>
                {swatchTokens.map((token) => <Swatch color={token.color} key={token.label} label={token.label} />)}
              </div>
              <div className={styles.tokenList}>
                {tokenRows.map(([label, value]) => (
                  <div className={styles.tokenRow} key={label}>
                    <span>{label}</span>
                    <code>{value}</code>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Persistido en navegador y aplicado en html[data-theme]" title="Theme switch" />
            <CardBody className={styles.settingsStack}>
              <ThemeSwitch onChange={onThemeChange} theme={theme} />
              <p className={styles.supportingText}>En modo claro el primario accesible baja a `#007A93`; sobre el accent cyan se usa `#061014`, nunca blanco.</p>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="brand">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Brand</div>
            <h2 className={styles.sectionTitle}>Brand block, logo mark y contraste</h2>
            <p className={styles.sectionDescription}>El bloque de marca combina geometria simple, wordmark y subtitulo operativo para funcionar tanto en sidebar como en superficies documentales.</p>
          </div>
        </div>
        <div className={styles.foundationGrid}>
          <Card>
            <CardBody className={styles.brandCard}>
              <BrandBlock subtitle="ERP Platform · Prototype" />
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Guideline del HTML original" title="Regla de contraste" />
            <CardBody>
              <div className={styles.contrastCallout}>Sobre `#00C3EA` usar texto `#061014`. Reservar el blanco para fondos oscuros, no para controles principales en claro.</div>
            </CardBody>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="buttons">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Actions</div>
            <h2 className={styles.sectionTitle}>Buttons e icon buttons</h2>
          </div>
        </div>
          <Card>
            <CardBody className={styles.componentRow}>
              <Button variant="primary">Primary</Button>
              <Button loading variant="primary">Syncing</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
            <Button size="sm" variant="secondary">Small</Button>
            <IconButton aria-label="Notificaciones"><InflightIcon name="bell" size={18} /></IconButton>
            <Avatar initials="EA" title="Edwin Arroyo" />
          </CardBody>
        </Card>
      </section>

      <section className={styles.section} id="badges">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>States</div>
            <h2 className={styles.sectionTitle}>Badges, pills y estados visuales</h2>
          </div>
        </div>
        <Card>
          <CardBody className={styles.componentRow}>
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="danger">Danger</Badge>
            <Badge tone="info">Info</Badge>
            <Badge tone="neutral">Neutral</Badge>
          </CardBody>
        </Card>
      </section>

      <section className={styles.section} id="cards">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Surfaces</div>
            <h2 className={styles.sectionTitle}>Cards y card head</h2>
          </div>
        </div>
        <div className={styles.foundationGrid}>
          <Card>
            <CardHeader action={<Badge tone="info">Card head</Badge>} description="Slots de titulo, descripcion y accion" title="Surface default" />
            <CardBody>
              <p className={styles.supportingText}>La card base sostiene tablas, metricas, settings, scorecards y patrones tecnicos sin variantes paralelas innecesarias.</p>
            </CardBody>
          </Card>
          <Card className={styles.metricCard}>
            <div className={styles.metricTop}>
              <div className={styles.metricIcon}><InflightIcon name="project" size={19} /></div>
              <span className={styles.metricTrend}>+2 nuevos</span>
            </div>
            <div className={styles.metricValue}>{overviewMetrics[0].value}</div>
            <div className={styles.metricLabel}>Metric card reusable</div>
          </Card>
        </div>
      </section>

      <section className={styles.section} id="metrics">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Metrics</div>
            <h2 className={styles.sectionTitle}>KPI cards y accent rows</h2>
          </div>
        </div>
        <div className={styles.metricGrid}>
          {overviewMetrics.map((metric) => (
            <Card className={styles.metricCard} key={`secondary-${metric.label}`}>
              <div className={styles.metricTop}>
                <div className={styles.metricIcon}><InflightIcon name={metric.icon} size={19} /></div>
                <Badge tone={metric.accentTone === "warning" ? "warning" : "success"}>{metric.accent}</Badge>
              </div>
              <div className={styles.metricValue}>{metric.value}</div>
              <div className={styles.metricLabel}>{metric.label}</div>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
