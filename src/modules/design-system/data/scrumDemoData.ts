import type { ScrumCardRecord, ScrumPriority, ScrumProject, ScrumStatus } from "@/components/scrum/types";

export const scrumDemoProjects: ScrumProject[] = [
  {
    id: "mission-automation",
    name: "Mission Automation",
    client: "Inflight Ops",
    phase: "Pilot release",
  },
  {
    id: "olara-delivery",
    name: "Olara Delivery",
    client: "Olara Residences",
    phase: "Delivery sprint",
  },
  {
    id: "brand-refresh",
    name: "Brand Refresh",
    client: "Internal",
    phase: "Discovery",
  },
  {
    id: "zero-cards-lab",
    name: "Zero Cards Lab",
    client: "Internal",
    phase: "Empty state",
  },
];

export const scrumDemoCards: ScrumCardRecord[] = [
  card("mission-automation", "scrum-1", "review", 0, "high", "Definir contrato MissionCompleted", "Alinear payload, audit trail y eventos del flujo tecnico.", "Edwin", 5, "2026-06-22T10:00:00.000Z"),
  card("mission-automation", "scrum-2", "inProgress", 0, "medium", "Montar request builder del simulador", "Traducir el ejercicio tecnico a una demo navegable dentro del design system.", "Mila", 3, "2026-06-22T14:30:00.000Z"),
  card("mission-automation", "scrum-3", "todo", 0, "medium", "Documentar validaciones de mission", "Mostrar errores y auditoria sin depender de backend real.", "Santi", 2, "2026-06-23T08:15:00.000Z"),
  card("mission-automation", "scrum-4", "backlog", 0, "high", "Cerrar copy del feedback de exito", "Alinear feedback de guardado, drop y confirmacion final.", "Nora", 2, "2026-06-23T09:20:00.000Z"),
  card("mission-automation", "scrum-5", "todo", 1, "low", "Ajustar reduced motion de shell", "Eliminar desplazamientos amplios y preservar comprension del cambio.", "Leo", 2, "2026-06-23T09:40:00.000Z"),
  card("mission-automation", "scrum-6", "inProgress", 1, "high", "Integrar board con drag overlay", "Mantener legibilidad y continuidad durante el movimiento.", "Ana", 8, "2026-06-23T10:00:00.000Z"),
  card("mission-automation", "scrum-7", "review", 1, "medium", "Revisar foco despues de drop", "Evitar perdida de foco en teclado y restore despues de cancelar.", "Sara", 3, "2026-06-23T10:20:00.000Z"),
  card("mission-automation", "scrum-8", "done", 0, "low", "Baseline de lint y build", "Validacion estatica registrada antes de editar.", "Luis", 1, "2026-06-23T10:45:00.000Z"),
  card("mission-automation", "scrum-9", "backlog", 1, "medium", "Normalizar tokens de motion", "Unificar duraciones, easing, distancia y escala tactil.", "Mila", 3, "2026-06-23T11:05:00.000Z"),
  card("mission-automation", "scrum-10", "todo", 2, "medium", "Migrar modal a form primitives", "Eliminar clases locales de input en create modal.", "Edwin", 2, "2026-06-23T11:20:00.000Z"),
  card("mission-automation", "scrum-11", "done", 1, "high", "Alinear gate de identidad viva", "Documentar criterios en ai y exponerlos en el lab.", "Paula", 3, "2026-06-23T11:35:00.000Z"),
  card("mission-automation", "scrum-12", "review", 2, "low", "Pulir announcements del board", "Ajustar mensajes para lectores de pantalla durante reorder.", "Leo", 1, "2026-06-23T11:50:00.000Z"),

  card("olara-delivery", "scrum-13", "backlog", 0, "high", "Revisar tablero de entregables", "Asegurar visibilidad de progreso, sample y aprobaciones del cliente.", "Ana", 8, "2026-06-21T12:00:00.000Z"),
  card("olara-delivery", "scrum-14", "done", 0, "low", "Preparar assets para handoff", "Organizar media final y checklist de cierre para operaciones.", "Leo", 2, "2026-06-20T09:00:00.000Z"),
  card("olara-delivery", "scrum-15", "todo", 0, "high", "Validar permisos de vuelo pendientes", "Consolidar estados pendientes antes del siguiente bloque de captura.", "Sara", 5, "2026-06-23T11:45:00.000Z"),
  card("olara-delivery", "scrum-16", "inProgress", 0, "medium", "Ordenar backlog por torre", "Separar dependencias por bloque, sample y cliente.", "Nico", 3, "2026-06-23T09:15:00.000Z"),
  card("olara-delivery", "scrum-17", "review", 0, "medium", "Confirmar checklist de QA visual", "Cruzar mobile, tablet y desktop con stakeholders.", "Vale", 2, "2026-06-23T10:10:00.000Z"),
  card("olara-delivery", "scrum-18", "backlog", 1, "low", "Actualizar legendas de prioridad", "Ajustar lenguaje visible de card y columnas.", "Luis", 1, "2026-06-23T10:55:00.000Z"),
  card("olara-delivery", "scrum-19", "todo", 1, "medium", "Preparar captura para penthouse", "Dependencia de sample aprobado por cliente.", "Ana", 5, "2026-06-23T12:05:00.000Z"),
  card("olara-delivery", "scrum-20", "inProgress", 1, "high", "Alinear drop feedback con operaciones", "Hacer visible destino, conteo y confirmacion posterior.", "Sara", 3, "2026-06-23T12:25:00.000Z"),
  card("olara-delivery", "scrum-21", "review", 1, "low", "Revisar tono del empty state", "Mantener CTA claro sin dramatizar la ausencia de cards.", "Leo", 1, "2026-06-23T12:40:00.000Z"),
  card("olara-delivery", "scrum-22", "done", 1, "medium", "Cerrar feedback del cliente", "Aprobacion recibida para bloque de lobby y amenities.", "Vale", 2, "2026-06-23T13:00:00.000Z"),

  card("brand-refresh", "scrum-23", "backlog", 0, "medium", "Definir estados del nuevo board", "Explorar continuidad entre hover, press, drag y selected.", "Mila", 2, "2026-06-23T08:00:00.000Z"),
  card("brand-refresh", "scrum-24", "todo", 0, "medium", "Armar matriz de forms", "Cubrir disabled, invalid, readonly, loading y success.", "Nora", 3, "2026-06-23T08:30:00.000Z"),
  card("brand-refresh", "scrum-25", "inProgress", 0, "high", "Crear filas operativas reutilizables", "Reemplazar listas documentales por primitives shared.", "Edwin", 5, "2026-06-23T09:05:00.000Z"),
  card("brand-refresh", "scrum-26", "review", 0, "low", "Verificar lenguaje de hover", "Asegurar que el producto responde sin parecer lúdico.", "Leo", 1, "2026-06-23T09:35:00.000Z"),
  card("brand-refresh", "scrum-27", "done", 0, "low", "Alinear docs de referencia", "Cruzar principios de Clarity con identidad propia.", "Paula", 2, "2026-06-23T09:55:00.000Z"),
  card("brand-refresh", "scrum-28", "todo", 1, "high", "Resolver tono de save feedback", "Hacerlo visible sin depender de color o spinner aislado.", "Sara", 3, "2026-06-23T10:25:00.000Z"),
  card("brand-refresh", "scrum-29", "inProgress", 1, "medium", "Documentar reduced motion", "Mostrar fallback por primitive dentro del design system.", "Luis", 2, "2026-06-23T10:45:00.000Z"),
  card("brand-refresh", "scrum-30", "review", 1, "medium", "Validar focus visible en dark", "Ajustar contraste y continuidad despues de mover contenido.", "Ana", 2, "2026-06-23T11:10:00.000Z"),
];

function card(
  projectId: string,
  id: string,
  status: ScrumStatus,
  order: number,
  priority: ScrumPriority,
  title: string,
  description: string,
  owner: string,
  estimate: number,
  createdAt: string,
): ScrumCardRecord {
  return {
    id,
    projectId,
    title,
    description,
    status,
    order,
    priority,
    owner,
    estimate,
    createdAt,
  };
}
