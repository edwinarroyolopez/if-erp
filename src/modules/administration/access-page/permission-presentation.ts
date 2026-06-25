import type { InflightIconName } from "@/lib/design-system/icons";
import type { AccessPermission } from "@/services/api/api-contracts";

export type PermissionPresentation = {
  label: string;
  description: string;
  moduleLabel: string;
  actionLabel: string;
  icon: InflightIconName;
};

type ModulePresentation = {
  label: string;
  description: string;
  icon: InflightIconName;
};

const modulePresentationByKey: Record<string, ModulePresentation> = {
  admin: {
    label: "Administracion",
    description: "Gestiona roles, personas, permisos y asignaciones de acceso.",
    icon: "shield",
  },
  crm: {
    label: "Clientes",
    description: "Gestiona el registro y la consulta de clientes.",
    icon: "users",
  },
  sales: {
    label: "Oportunidades",
    description: "Gestiona oportunidades comerciales y conversiones a proyecto.",
    icon: "road",
  },
  projects: {
    label: "Proyectos",
    description: "Gestiona proyectos y acceso por proyecto.",
    icon: "project",
  },
  flight: {
    label: "Operaciones de vuelo",
    description: "Gestiona misiones y ejecucion operativa.",
    icon: "flight",
  },
  image: {
    label: "Imagen",
    description: "Gestiona lotes, muestras y aprobaciones de imagen.",
    icon: "image",
  },
  deliverables: {
    label: "Entregables",
    description: "Gestiona entregables y aprobaciones operativas.",
    icon: "grid",
  },
  finance: {
    label: "Finanzas",
    description: "Gestiona solicitudes y aprobaciones de facturacion.",
    icon: "money",
  },
  security: {
    label: "Seguridad",
    description: "Gestiona sesiones y controles de seguridad.",
    icon: "lock",
  },
  integrations: {
    label: "Integraciones",
    description: "Gestiona cuentas de servicio e integraciones.",
    icon: "data",
  },
};

const actionLabelByKey: Record<string, string> = {
  read: "Ver",
  create: "Crear",
  assign: "Asignar",
  assign_roles: "Asignar roles",
  convert_to_project: "Convertir",
  complete: "Completar",
  ingest: "Ingestar",
  approve: "Aprobar",
  request: "Solicitar",
  revoke: "Revocar",
  rotate: "Rotar",
};

const knownPermissionPresentationByKey: Record<string, Pick<PermissionPresentation, "label" | "description">> = {
  "crm.client.read": {
    label: "Ver clientes",
    description: "Permite consultar el catalogo de clientes.",
  },
  "crm.client.create": {
    label: "Crear clientes",
    description: "Permite registrar clientes nuevos.",
  },
  "sales.opportunity.read": {
    label: "Ver oportunidades",
    description: "Permite consultar oportunidades comerciales.",
  },
  "sales.opportunity.create": {
    label: "Crear oportunidades",
    description: "Permite registrar oportunidades nuevas.",
  },
  "sales.opportunity.convert_to_project": {
    label: "Convertir oportunidades en proyectos",
    description: "Permite convertir una oportunidad aprobada en proyecto.",
  },
  "projects.project.read": {
    label: "Ver proyectos",
    description: "Permite consultar proyectos activos.",
  },
  "projects.project.create": {
    label: "Crear proyectos",
    description: "Permite registrar proyectos nuevos.",
  },
  "projects.project.assign_roles": {
    label: "Asignar roles en proyectos",
    description: "Permite definir que roles pueden acceder a un proyecto.",
  },
  "flight.mission.read": {
    label: "Ver misiones",
    description: "Permite consultar misiones y su estado operativo.",
  },
  "flight.mission.create": {
    label: "Crear misiones",
    description: "Permite registrar misiones nuevas.",
  },
  "flight.mission.complete": {
    label: "Completar misiones",
    description: "Permite marcar una mision como completada.",
  },
  "flight.request.create": {
    label: "Crear solicitudes de vuelo",
    description: "Permite crear solicitudes de vuelo sobre Mission.",
  },
  "flight.request.assign": {
    label: "Asignar pilotos",
    description: "Permite asignar o reasignar pilotos a una solicitud.",
  },
  "flight.request.read": {
    label: "Ver solicitudes de vuelo",
    description: "Permite consultar solicitudes de vuelo y su estado operativo.",
  },
  "flight.request.start": {
    label: "Responder e iniciar vuelo",
    description: "Permite al piloto asignado aceptar, rechazar o iniciar la solicitud.",
  },
  "flight.request.complete": {
    label: "Completar/fallar vuelo",
    description: "Permite al piloto asignado completar o fallar el vuelo.",
  },
  "flight.request.cancel": {
    label: "Cancelar solicitud de vuelo",
    description: "Permite cancelar antes de que el vuelo este en progreso.",
  },
  "flight.media.upload": {
    label: "Subir media de vuelo",
    description: "Permite al piloto subir fotos y videos del vuelo.",
  },
  "flight.media.read": {
    label: "Ver media de vuelo",
    description: "Permite ver fotos y videos asociados a la mision.",
  },
  "flight.observation.write": {
    label: "Escribir observaciones de vuelo",
    description: "Permite registrar observaciones y cerrar la revision.",
  },
  "image.media_batch.read": {
    label: "Ver lotes de media",
    description: "Permite consultar lotes de carga de imagen.",
  },
  "image.media_batch.ingest": {
    label: "Ingestar lotes de media",
    description: "Permite iniciar la carga de un lote de media.",
  },
  "image.sample.read": {
    label: "Ver muestras",
    description: "Permite consultar muestras de imagen.",
  },
  "image.sample.create": {
    label: "Crear muestras",
    description: "Permite registrar muestras nuevas.",
  },
  "image.sample.approve": {
    label: "Aprobar muestras",
    description: "Permite aprobar muestras de imagen.",
  },
  "deliverables.deliverable.read": {
    label: "Ver entregables",
    description: "Permite consultar entregables disponibles.",
  },
  "deliverables.deliverable.create": {
    label: "Crear entregables",
    description: "Permite registrar entregables nuevos.",
  },
  "deliverables.deliverable.approve": {
    label: "Aprobar entregables",
    description: "Permite aprobar entregables para su cierre.",
  },
  "finance.invoice.read": {
    label: "Ver facturas",
    description: "Permite consultar facturas y solicitudes.",
  },
  "finance.invoice.request": {
    label: "Solicitar facturas",
    description: "Permite generar solicitudes de facturacion.",
  },
  "finance.invoice.approve": {
    label: "Aprobar facturas",
    description: "Permite aprobar solicitudes de factura.",
  },
  "admin.permission.read": {
    label: "Ver permisos",
    description: "Permite consultar el catalogo de permisos del sistema.",
  },
  "admin.role.read": {
    label: "Ver roles",
    description: "Permite consultar los roles disponibles.",
  },
  "admin.role.create": {
    label: "Crear roles",
    description: "Permite registrar roles nuevos.",
  },
  "admin.permission.assign": {
    label: "Asignar permisos a roles",
    description: "Permite cambiar la cobertura de permisos de un rol.",
  },
  "admin.role_assignment.read": {
    label: "Ver asignaciones de rol",
    description: "Permite consultar las asignaciones de acceso existentes.",
  },
  "admin.role.assign": {
    label: "Asignar roles a personas",
    description: "Permite otorgar un rol a una persona segun el alcance elegido.",
  },
  "admin.user.read": {
    label: "Ver personas",
    description: "Permite buscar y consultar personas disponibles para asignacion.",
  },
  "security.session.revoke": {
    label: "Revocar sesiones",
    description: "Permite cerrar sesiones activas por seguridad.",
  },
  "integrations.service_account.create": {
    label: "Crear cuentas de servicio",
    description: "Permite registrar cuentas de servicio para integraciones.",
  },
  "integrations.service_account.rotate": {
    label: "Rotar credenciales de servicio",
    description: "Permite regenerar credenciales de cuentas de servicio.",
  },
};

export function getPermissionPresentation(permission: AccessPermission): PermissionPresentation {
  const modulePresentation = getPermissionModulePresentation(permission.moduleKey);
  const knownPresentation = knownPermissionPresentationByKey[permission.key];

  if (knownPresentation) {
    return {
      ...knownPresentation,
      moduleLabel: modulePresentation.label,
      actionLabel: getPermissionActionLabel(permission.actionKey),
      icon: modulePresentation.icon,
    };
  }

  return {
    label: `${getPermissionActionLabel(permission.actionKey)} ${humanizeToken(permission.resourceKey, true)}`,
    description: permission.description ?? `Permite ${humanizeToken(permission.actionKey).toLowerCase()} ${humanizeToken(permission.resourceKey).toLowerCase()}.`,
    moduleLabel: modulePresentation.label,
    actionLabel: getPermissionActionLabel(permission.actionKey),
    icon: modulePresentation.icon,
  };
}

export function getPermissionModulePresentation(moduleKey: string): ModulePresentation {
  return (
    modulePresentationByKey[moduleKey] ?? {
      label: humanizeToken(moduleKey, true),
      description: `Gestiona permisos del modulo ${humanizeToken(moduleKey).toLowerCase()}.`,
      icon: "settings",
    }
  );
}

export function getPermissionActionLabel(actionKey: string) {
  return actionLabelByKey[actionKey] ?? humanizeToken(actionKey, true);
}

function humanizeToken(value: string, capitalize = false) {
  const humanized = value
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .trim()
    .replace(/\s+/g, " ");

  if (!humanized) {
    return "Permiso";
  }

  if (!capitalize) {
    return humanized;
  }

  return humanized.charAt(0).toUpperCase() + humanized.slice(1);
}
