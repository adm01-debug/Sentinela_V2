export const PERMISSIONS = {
  // Employees
  EMPLOYEES_VIEW: "employees.view",
  EMPLOYEES_CREATE: "employees.create",
  EMPLOYEES_EDIT: "employees.edit",
  EMPLOYEES_DELETE: "employees.delete",
  // Teams
  TEAMS_VIEW: "teams.view",
  TEAMS_EDIT: "teams.edit",
  // Screenshots
  SECURITY_VIEW: "security.view",
  SECURITY_MANAGE: "security.manage",
  // Reports
  REPORTS_VIEW: "reports.view",
  REPORTS_EXPORT: "reports.export",
  // Settings
  SETTINGS_VIEW: "settings.view",
  SETTINGS_EDIT: "settings.edit",
  // Admin
  ADMIN_ACCESS: "dashboard.view",
  ADMIN_USERS: "users.view",
  ADMIN_ROLES: "roles.view",
  ADMIN_BILLING: "settings.view",
  ADMIN_INTEGRATIONS: "settings.view",
} as const;

export const ROLE_PERMISSIONS = {
  admin: Object.values(PERMISSIONS),
  manager: [
    PERMISSIONS.EMPLOYEES_VIEW,
    PERMISSIONS.EMPLOYEES_EDIT,
    PERMISSIONS.TEAMS_VIEW,
    PERMISSIONS.TEAMS_EDIT,
    PERMISSIONS.SECURITY_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ],
  viewer: [PERMISSIONS.EMPLOYEES_VIEW, PERMISSIONS.TEAMS_VIEW, PERMISSIONS.SECURITY_VIEW, PERMISSIONS.REPORTS_VIEW],
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
export type Role = keyof typeof ROLE_PERMISSIONS;
