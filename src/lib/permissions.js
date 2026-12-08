const ACTION_ALIASES = {
  view: ["view"],
  create: ["create", "add"],
  update: ["update", "edit"],
  delete: ["delete", "remove"],
};

/**
 * Checks if the current logged-in user has permission for a module and action.
 * @param {Object|null} user - The user object from useAuthStore.
 * @param {string} [requiredModule] - The name of the module to check.
 * @param {string} [action="view"] - The action to check (view, create, update, delete).
 * @returns {boolean} True if permitted, false otherwise.
 */
export const can = (user, requiredModule, action = "view") => {
  if (!user) return false;

  // If user is superadmin, grant access to everything
  if (user.type === "super_admin" || user.role?.name?.toLowerCase() === "superadmin") {
    return true;
  }

  // If no required module is specified, it's public to authenticated users
  if (!requiredModule) return true;

  // Find user permissions in either user.role.permissions or user.permissions
  const permissions = user.role?.permissions || user.permissions || [];

  // Find permission matching the required module (case-insensitive)
  const permission = permissions.find(
    (p) => p.module?.toLowerCase() === requiredModule.toLowerCase()
  );

  if (!permission) return false;

  const targetAction = action.toLowerCase();
  const acceptedActions = ACTION_ALIASES[targetAction] || [targetAction];

  return Boolean(
    permission.actions?.some((a) =>
      acceptedActions.includes(a.action?.toLowerCase())
    )
  );
};

/**
 * Checks if the current logged-in user has permission to view a specific module.
 * @param {Object|null} user - The user object from useAuthStore.
 * @param {string} [requiredModule] - The name of the module to check.
 * @returns {boolean} True if permitted, false otherwise.
 */
export const hasModulePermission = (user, requiredModule) => {
  return can(user, requiredModule, "view");
};
