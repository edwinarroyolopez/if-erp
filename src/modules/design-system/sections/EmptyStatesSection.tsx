import { Button } from "@/components/ui/button";
import { EmptyState, EmptyStateCard } from "@/components/ui/empty-state";
import styles from "../DesignSystemPage.module.css";

const emptyStateShowcase = [
  {
    variant: "projects" as const,
    title: "Aun no hay proyectos activos",
    description: "Crea tu primer proyecto para empezar a organizar vuelos, entregables y backlog operativo.",
    action: "Crear proyecto",
  },
  {
    variant: "cards" as const,
    title: "Este proyecto todavia no tiene cards",
    description: "Agrega una primera tarea para que el equipo vea el trabajo pendiente por columna.",
    action: "Crear primera card",
  },
  {
    variant: "search" as const,
    title: "La busqueda no encontro coincidencias",
    description: "Prueba con otro termino o vuelve a una seccion mas amplia para recuperar contexto.",
    action: "Limpiar busqueda",
  },
  {
    variant: "missions" as const,
    title: "No hay misiones listas para cerrar",
    description: "Completa validaciones tecnicas o espera la aprobacion del sample antes de publicar eventos.",
    action: "Ver pendientes",
  },
  {
    variant: "media" as const,
    title: "No existen assets cargados",
    description: "Sube media base o sincroniza la captura de vuelo para destrabar la automatizacion de imagenes.",
    action: "Subir media",
  },
  {
    variant: "permissions" as const,
    title: "Falta un permiso para continuar",
    description: "Solicita acceso antes de tocar acciones sensibles del board o de la operacion.",
    action: "Solicitar acceso",
  },
  {
    variant: "error" as const,
    title: "No pudimos cargar esta vista",
    description: "Preserva el contexto y ofrece una recuperacion clara cuando algo falle.",
    action: "Reintentar",
  },
  {
    variant: "readonly" as const,
    title: "Vista solo lectura",
    description: "Muestra estado y proximo paso sin vender acciones bloqueadas como si estuvieran disponibles.",
    action: "Entendido",
  },
];

export function EmptyStatesSection() {
  return (
    <section className={styles.section} id="empty-states">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>Empty States</div>
          <h2 className={styles.sectionTitle}>Estados vacios accionables y comprensibles</h2>
          <p className={styles.sectionDescription}>La referencia de `clarity` refuerza la regla correcta: un empty state no es relleno visual; debe explicar el contexto y proponer el siguiente paso util.</p>
        </div>
      </div>

      <div className={styles.foundationGrid}>
        {emptyStateShowcase.map((item) => (
          <EmptyStateCard key={item.variant}>
            <EmptyState
              description={item.description}
              primaryAction={<Button variant="primary">{item.action}</Button>}
              secondaryAction={<Button variant="ghost">Ver guideline</Button>}
              title={item.title}
              variant={item.variant}
            />
          </EmptyStateCard>
        ))}
      </div>
    </section>
  );
}
