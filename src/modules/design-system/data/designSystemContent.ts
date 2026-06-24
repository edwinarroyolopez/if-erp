export const overviewMetrics = [
  { icon: "project", label: "Proyectos publicos identificados", value: "24", accent: "+3 este mes", accentTone: "success" },
  { icon: "flight", label: "Misiones activas · demo", value: "12", accent: "3 en riesgo", accentTone: "warning" },
  { icon: "image", label: "Assets en procesamiento · demo", value: "2,480", accent: "92% QC", accentTone: "success" },
  { icon: "money", label: "Pipeline comercial · demo", value: "$418k", accent: "+8.4%", accentTone: "success" },
] as const;

export const projectRows = [
  { name: "Villa Miami", client: "Terra Group", deliverables: "360 · Cut Views · Backplates", status: "Edicion", progress: 78, risk: "Golden hour", pm: "Erica R." },
  { name: "Olara Residences", client: "Savannah Developers", deliverables: "360 · Cut Views · Backplates", status: "Captura", progress: 46, risk: "Normal", pm: "Camila M." },
  { name: "Waldorf Astoria Miami", client: "PMG", deliverables: "360 · Cut Views · Backplates", status: "Entregado", progress: 100, risk: "Normal", pm: "Erica R." },
  { name: "Baccarat Residences", client: "Related Group", deliverables: "360 · Cut Views · Backplates", status: "Aprobacion", progress: 92, risk: "Sample", pm: "David H." },
] as const;

export const strengths = [
  ["Flujo comercial completo", "CRM, ventas y proyectos desde lead hasta entrega."],
  ["Flight Automation", "Ataca errores, golden hour y capacidad de captura."],
  ["Image Automation", "Escala el sample aprobado a lotes consistentes."],
  ["Fuente unica de verdad", "Reemplaza Sheets, Monday, WhatsApp y links dispersos."],
  ["Plataforma extensible", "Eventos y APIs permiten integrar motores especializados."],
] as const;

export const risks = [
  ["Big bang funcional", "Demasiados modulos diluyen el proyecto que mueve la aguja."],
  ["Madurez de vuelo", "Un fallo operativo o regulatorio impacta ingresos."],
  ["Interoperabilidad", "Sin contratos de eventos aparecen inconsistencias."],
  ["IA prematura", "Sin samples y datasets confiables, no hay valor medible."],
  ["ERP desde cero", "Costo alto si se replica software commodity."],
] as const;

export const roadmapItems = [
  { day: "30d", title: "Alinear y medir", bullets: ["Objetivo anual y value stream", "Mapa de equipo y skills", "Contratos de datos/eventos", "Baseline de retrabajo y tiempos"] },
  { day: "90d", title: "MVP que mueve la aguja", bullets: ["Flight Ops minimo funcional", "CRM + proyectos", "Auditoria y observabilidad", "Primer piloto controlado"] },
  { day: "180d", title: "Escalar produccion", bullets: ["Image Automation", "Sample approval workflow", "Reportes operativos", "Integracion financiera"] },
  { day: "365d", title: "Plataforma robusta", bullets: ["Portal de arquitectos", "Entrega cliente", "IA acotada y medida", "Expansion geografica"] },
] as const;

export const assessmentCriteria = [
  { label: "Arquitectura", score: "18 / 20", value: 90 },
  { label: "Criterio de negocio", score: "19 / 20", value: 95 },
  { label: "Integracion", score: "13 / 15", value: 87 },
  { label: "Roadmap", score: "13 / 15", value: 87 },
  { label: "Programacion", score: "12 / 15", value: 80 },
  { label: "Comunicacion", score: "8 / 10", value: 80 },
  { label: "Estrategia IA", score: "4 / 5", value: 80 },
] as const;

export const assessmentTabs = [
  { value: "review", label: "1 · Arquitectura" },
  { value: "plan", label: "2 · Roadmap" },
  { value: "integration", label: "3 · Integracion" },
  { value: "model", label: "4 · Datos" },
  { value: "exercise", label: "5 · Codigo" },
  { value: "eventdesign", label: "6 · Eventos" },
  { value: "aistrategy", label: "7 · IA" },
  { value: "executive", label: "8 · Ejecutivo" },
] as const;

export const architectureInputNodes = [
  ["CRM & Sales", "Clientes, oportunidades, cotizaciones"],
  ["Client Portal", "Planos, puntos, tracking y entregables"],
  ["Finance Adapter", "Facturas, pagos, intercompany"],
] as const;

export const architectureOutputNodes = [
  ["Flight Automation", "Plan, mision, telemetria"],
  ["Image Automation", "Ingesta, sample, batch, QC"],
  ["Analytics", "Eventos operativos y KPIs"],
] as const;

export const coreModules = [
  ["Project Service", "Workflow y ownership"],
  ["Audit Service", "Trazabilidad inmutable"],
  ["Flight Ops", "MPO → Mission"],
  ["Image Ops", "Batch → Sample → QC"],
] as const;

export const flowSteps = [
  ["Lead", "CRM y oportunidad"],
  ["Project", "Alcance y SOW"],
  ["MPO", "Pisos y viewpoints"],
  ["Mission", "Plan y captura"],
  ["MediaBatch", "Ingesta y checksums"],
  ["Sample", "Aprobacion cliente"],
  ["Deliverable", "Batch + QC"],
  ["Invoice", "Hito facturable"],
] as const;

export const entityCards = [
  { title: "Client", meta: "Root", primary: true, fields: ["id: uuid", "legalName: string", "segment: enum", "billingProfileId"] },
  { title: "Project", meta: "1:N", primary: true, fields: ["clientId: FK", "site: geography", "phase: enum", "legalEntityId"] },
  { title: "MPO", meta: "1:N", primary: false, fields: ["projectId: FK", "version: int", "viewpoints: jsonb", "status: enum"] },
  { title: "Mission", meta: "1:N", primary: true, fields: ["mpoId: FK", "pilotId / droneId", "windowStart/end", "status: enum"] },
  { title: "MediaBatch", meta: "1:N", primary: false, fields: ["missionId: FK", "assetCount", "manifestChecksum", "status: enum"] },
  { title: "Deliverable", meta: "1:N", primary: false, fields: ["projectId / batchId", "type / version", "approvalStatus", "dueAt"] },
  { title: "Invoice", meta: "1:N", primary: false, fields: ["projectId / clientId", "legalEntityId", "amount / currency", "status"] },
  { title: "UserRole", meta: "N:N", primary: false, fields: ["userId / roleId", "scopeType / scopeId", "validFrom/to", "permissions"] },
] as const;

export const eventCards = [
  { title: "MissionCompleted.v1", description: "Dispara ingesta y prepara Image Automation.", fields: ["eventId", "missionId", "occurredAt"] },
  { title: "MediaIngested.v1", description: "Confirma lote, conteo, checksums y storage.", fields: ["mediaBatchId", "assetCount"] },
  { title: "SampleApproved.v1", description: "Autoriza el procesamiento masivo del lote.", fields: ["sampleId", "approvedBy"] },
  { title: "InvoiceRequested.v1", description: "Solicita facturacion desde un hito aceptado.", fields: ["projectId", "amount"] },
] as const;

export const aiCards = {
  now: [
    "Transferencia del look aprobado a lotes similares.",
    "Deteccion de anomalias y faltantes en captura.",
    "Prediccion meteorologica como asistencia, no decision final.",
    "Clasificacion y etiquetado de activos.",
  ],
  later: [
    "Analitica predictiva corporativa sin historial confiable.",
    "Chatbot general sin casos de uso y ownership.",
    "Aprobacion autonoma de vuelos o compliance.",
    "Decisiones financieras sin supervision humana.",
  ],
} as const;

export const kanbanColumns = [
  { title: "Discovery", count: 4, tasks: [{ title: "Related Group · New tower", description: "360 + backplates · Miami", badge: "$58k", tone: "neutral", initials: ["ER"] }] },
  { title: "Proposal", count: 3, tasks: [{ title: "Terra · Architecture views", description: "MPO + CodeView · 42 floors", badge: "$92k", tone: "info", initials: ["ER", "AA"] }] },
  { title: "Negotiation", count: 2, tasks: [{ title: "PMG · Lifestyle campaign", description: "Film + aerial + social cuts", badge: "$126k", tone: "warning", initials: ["AR"] }] },
  { title: "Won", count: 9, tasks: [{ title: "Villa Miami", description: "360 + cut views + backplates", badge: "Project", tone: "success", initials: ["ER", "PM"] }] },
] as const;

export const settingsRows = [
  { title: "Tema", description: "Preferencia guardada en el navegador." },
  { title: "Color institucional", description: "Inflight Cyan · #00C3EA" },
  { title: "Densidad", description: "Interfaz profesional, legible y orientada a tablas." },
  { title: "Entidad por defecto", description: "Contabilidad y permisos por empresa." },
] as const;

export const swatchTokens = [
  { label: "Brand accent", color: "#00c3ea" },
  { label: "Light primary", color: "#007a93" },
  { label: "Graphite", color: "#373737" },
  { label: "Dark background", color: "#090d0f" },
  { label: "Success", color: "#137a55" },
  { label: "Danger", color: "#b42336" },
] as const;

export const tokenRows = [
  ["Brand accent", "#00C3EA"],
  ["Light primary", "#007A93"],
  ["Dark background", "#090D0F"],
  ["Control height", "44px"],
  ["Compact action height", "40px"],
  ["Card radius", "18px"],
  ["Focus ring", "1px + 4px"],
  ["Success", "#137A55"],
  ["Danger", "#B42336"],
] as const;

export const missionOptions = [
  { value: "MIS-1042", label: "MIS-1042 · READY_TO_COMPLETE", state: "READY_TO_COMPLETE" },
  { value: "MIS-1043", label: "MIS-1043 · IN_PROGRESS", state: "IN_PROGRESS" },
  { value: "MIS-1038", label: "MIS-1038 · COMPLETED", state: "COMPLETED" },
] as const;

export const responsiveRules = [
  ["1180px", "Grids 4/3 cambian a 2 columnas; layouts complejos se apilan; roadmap pasa a 2 columnas."],
  ["820px", "Shell pasa a drawer movil, topbar se comprime, busqueda se oculta, hero reduce padding."],
  ["520px", "Metric grids pasan a una columna y acciones secundarias del topbar se simplifican."],
] as const;
