import { InitialsStack } from "@/components/people/initials-stack";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Swatch } from "@/components/ui/swatch";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { kanbanColumns, settingsRows, swatchTokens, tokenRows } from "@/modules/design-system/data/designSystemContent";
import styles from "../DesignSystemPage.module.css";

type KanbanSettingsSectionProps = {
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
};

export function KanbanSettingsSection({ onThemeChange, theme }: KanbanSettingsSectionProps) {
  return (
    <>
      <section className={styles.section} id="kanban">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Kanban</div>
            <h2 className={styles.sectionTitle}>Kanban board, columns y task cards</h2>
          </div>
        </div>
        <Card>
          <CardBody>
            <div className={styles.kanbanBoard}>
              {kanbanColumns.map((column) => (
                <div className={styles.kanbanColumn} key={column.title}>
                  <div className={styles.kanbanHead}>{column.title} <span>{column.count}</span></div>
                  {column.tasks.map((task) => (
                    <div className={styles.taskCard} key={task.title}>
                      <b>{task.title}</b>
                      <p>{task.description}</p>
                      <div className={styles.taskFooter}>
                        <Badge tone={task.tone}>{task.badge}</Badge>
                        <InitialsStack initials={task.initials} />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </section>

      <section className={styles.section} id="settings">
        <div className={styles.sectionHeader}>
          <div>
            <div className={styles.eyebrow}>Settings</div>
            <h2 className={styles.sectionTitle}>Settings rows, swatches y tokens</h2>
          </div>
        </div>
        <div className={styles.foundationGrid}>
          <Card>
            <CardBody>
              <div className={styles.settingsStack}>
                <div className={styles.settingsRow}><div><b>{settingsRows[0].title}</b><p>{settingsRows[0].description}</p></div><ThemeSwitch onChange={onThemeChange} theme={theme} /></div>
                <div className={styles.settingsRow}><div><b>{settingsRows[1].title}</b><p>{settingsRows[1].description}</p></div><div className={styles.swatchRow}>{swatchTokens.slice(0, 3).map((token) => <Swatch color={token.color} key={token.label} label={token.label} />)}</div></div>
                <div className={styles.settingsRow}><div><b>{settingsRows[2].title}</b><p>{settingsRows[2].description}</p></div><Badge tone="neutral">Confortable</Badge></div>
                <div className={styles.settingsRow}><div><b>{settingsRows[3].title}</b><p>{settingsRows[3].description}</p></div><Badge tone="info">Inflight Solutions LLC</Badge></div>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader description="Paleta funcional" title="Tokens principales" />
            <CardBody>
              <div className={styles.tokenList}>
                {tokenRows.map(([label, value]) => (
                  <div className={styles.tokenRow} key={label}>
                    <span>{label}</span>
                    <code>{value}</code>
                  </div>
                ))}
              </div>
              <div className={styles.tokenGradient}>Brand cyan con soporte claro/oscuro y contraste accesible para controles principales.</div>
            </CardBody>
          </Card>
        </div>
      </section>
    </>
  );
}
