import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.intro}>
          <h1>InflightOS ya tiene su primera entrega publica.</h1>
          <p>La documentacion visual, tokens y componentes extraidos del prototipo viven en una sola ruta navegable y publica.</p>
        </div>
        <div className={styles.ctas}>
          <a className={styles.primary} href="/design-system">Abrir /design-system</a>
          <a className={styles.secondary} href="/design-system#technical-simulator">Ver simulador tecnico</a>
        </div>
      </main>
    </div>
  );
}
