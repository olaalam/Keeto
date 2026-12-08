import test from "node:test";
import assert from "node:assert/strict";
import { can, hasModulePermission } from "../src/lib/permissions.js";

test("denies access when user is null", () => {
  assert.equal(can(null, "Countries", "view"), false);
  assert.equal(hasModulePermission(null, "Countries"), false);
});

test("grants full access to super_admin and superadmin role", () => {
  assert.equal(can({ type: "super_admin" }, "Admins", "delete"), true);
  assert.equal(can({ role: { name: "SuperAdmin" } }, "Orders", "create"), true);
});

test("allows public routes when requiredModule is omitted", () => {
  assert.equal(can({ role: { permissions: [] } }, undefined, "view"), true);
});

test("checks module and action permissions case-insensitively with aliases", () => {
  const user = {
    role: {
      permissions: [
        {
          module: "Countries",
          actions: [{ action: "View" }, { action: "Add" }, { action: "Edit" }],
        },
      ],
    },
  };

  assert.equal(hasModulePermission(user, "countries"), true);
  assert.equal(can(user, "Countries", "view"), true);
  assert.equal(can(user, "Countries", "create"), true);
  assert.equal(can(user, "Countries", "update"), true);
  assert.equal(can(user, "Countries", "delete"), false);
  assert.equal(can(user, "Admins", "view"), false);
});
