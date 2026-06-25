import type { InflightIconName } from "@/lib/design-system/icons";

export type NavigationItem = {
  id: string;
  label: string;
  href: string;
  icon: InflightIconName;
  requiredPermission?: string;
  exact?: boolean;
  implemented: boolean;
};

export type NavigationGroup = {
  id: string;
  label: string;
  items: NavigationItem[];
};

export const navigationRegistry: NavigationGroup[] = [
  {
    id: "summary",
    label: "Resumen",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard",
        icon: "grid",
        exact: true,
        implemented: true,
      },
    ],
  },
  {
    id: "operation",
    label: "Operacion",
    items: [
      {
        id: "projects",
        label: "Proyectos",
        href: "/projects",
        icon: "project",
        requiredPermission: "projects.project.read",
        implemented: true,
      },
      {
        id: "missions",
        label: "Misiones",
        href: "/missions",
        icon: "flight",
        requiredPermission: "flight.request.read",
        implemented: true,
      },
      {
        id: "media-batches",
        label: "Media batches",
        href: "/media-batches",
        icon: "image",
        requiredPermission: "image.media_batch.read",
        implemented: true,
      },
      {
        id: "deliverables",
        label: "Entregables",
        href: "/deliverables",
        icon: "data",
        requiredPermission: "deliverables.deliverable.read",
        implemented: true,
      },
    ],
  },
  {
    id: "commercial",
    label: "Comercial",
    items: [
      {
        id: "clients",
        label: "Clientes",
        href: "/clients",
        icon: "users",
        requiredPermission: "crm.client.read",
        implemented: true,
      },
      {
        id: "opportunities",
        label: "Oportunidades",
        href: "/opportunities",
        icon: "road",
        requiredPermission: "sales.opportunity.read",
        implemented: true,
      },
    ],
  },
  {
    id: "finance",
    label: "Finanzas",
    items: [
      {
        id: "invoice-requests",
        label: "Solicitudes de factura",
        href: "/invoice-requests",
        icon: "money",
        requiredPermission: "finance.invoice.read",
        implemented: true,
      },
    ],
  },
  {
    id: "management",
    label: "Gestion",
    items: [
      {
        id: "scrum",
        label: "Scrum",
        href: "/scrum",
        icon: "test",
        implemented: true,
      },
    ],
  },
  {
    id: "administration",
    label: "Administracion",
    items: [
      {
        id: "access",
        label: "Accesos",
        href: "/administration/access",
        icon: "settings",
        requiredPermission: "admin.role.read",
        implemented: true,
      },
      {
        id: "sessions",
        label: "Sesiones",
        href: "/settings/sessions",
        icon: "event",
        implemented: true,
      },
    ],
  },
  {
    id: "intelligence",
    label: "Inteligencia",
    items: [
      {
        id: "inflightos-brain",
        label: "InflightOS - Brain",
        href: "/brain",
        icon: "ai",
        implemented: true,
      },
    ],
  },
];

export function getVisibleNavigationGroups(capabilities: string[]) {
  return navigationRegistry
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.implemented && (!item.requiredPermission || capabilities.includes(item.requiredPermission)),
      ),
    }))
    .filter((group) => group.items.length > 0);
}
