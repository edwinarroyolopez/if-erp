import { describe, expect, it } from "vitest";
import { getPermissionActionLabel, getPermissionModulePresentation, getPermissionPresentation } from "./permission-presentation";

describe("permission-presentation", () => {
  it("returns curated copy for known permissions", () => {
    expect(
      getPermissionPresentation({
        id: "permission-1",
        key: "admin.role.assign",
        moduleKey: "admin",
        resourceKey: "role",
        actionKey: "assign",
      }),
    ).toEqual({
      label: "Asignar roles a personas",
      description: "Permite otorgar un rol a una persona segun el alcance elegido.",
      moduleLabel: "Administracion",
      actionLabel: "Asignar",
      icon: "shield",
    });
  });

  it("falls back safely for unknown permissions", () => {
    expect(
      getPermissionPresentation({
        id: "permission-2",
        key: "ops.alert.resolve",
        moduleKey: "ops",
        resourceKey: "alert",
        actionKey: "resolve",
        description: undefined,
      }),
    ).toEqual({
      label: "Resolve Alert",
      description: "Permite resolve alert.",
      moduleLabel: "Ops",
      actionLabel: "Resolve",
      icon: "settings",
    });

    expect(getPermissionModulePresentation("ops").description).toBe("Gestiona permisos del modulo ops.");
    expect(getPermissionActionLabel("rotate")).toBe("Rotar");
  });
});
