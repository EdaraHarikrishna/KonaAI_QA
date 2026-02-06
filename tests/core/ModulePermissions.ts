/**
 * Role-Based Access Control Configuration
 * Define permissions at module/feature level instead of per test case
 */

export interface ModulePermissions {
  module: string;
  description: string;
  allowedRoles: string[];
  deniedRoles?: string[];
}

/**
 * Define permissions by module/feature
 * Much more scalable than per-test-case permissions
 */
export const modulePermissions: Record<string, ModulePermissions> = {
  // Project Management Module
  "ProjectManagement": {
    module: "ProjectManagement",
    description: "All Project Management features",
    allowedRoles: ["InstanceAdmin", "ClientAdmin", "ClientIT", "DataManager"],
    deniedRoles: ["Guest", "L1User", "L2User"]
  },

  // Project Create Sub-Module
  "ProjectManagement.Create": {
    module: "ProjectManagement.Create",
    description: "Project creation features",
    allowedRoles: ["InstanceAdmin", "ClientAdmin"],
    deniedRoles: ["Guest", "DataManager", "L1User", "L2User", "ClientIT"]
  },

  // Project View Sub-Module
  "ProjectManagement.View": {
    module: "ProjectManagement.View",
    description: "Project viewing features",
    allowedRoles: ["InstanceAdmin", "ClientAdmin", "ClientIT", "DataManager"],
    deniedRoles: ["Guest", "L1User", "L2User"]
  },

  // Admin Module
  "Admin": {
    module: "Admin",
    description: "Admin dashboard and features",
    allowedRoles: ["InstanceAdmin", "ClientIT"],
    deniedRoles: ["Guest", "DataManager", "L1User", "L2User", "ClientAdmin"]
  },

  // User Management
  "Admin.UserManagement": {
    module: "Admin.UserManagement",
    description: "User management features",
    allowedRoles: ["InstanceAdmin"],
    deniedRoles: ["Guest", "DataManager", "L1User", "L2User", "ClientAdmin", "ClientIT"]
  },

  // Settings
  "Settings": {
    module: "Settings",
    description: "Application settings",
    allowedRoles: ["InstanceAdmin", "ClientAdmin", "ClientIT"],
    deniedRoles: ["Guest", "DataManager", "L1User", "L2User"]
  },

  // Reports
  "Reports": {
    module: "Reports",
    description: "Reporting features",
    allowedRoles: ["InstanceAdmin", "ClientAdmin", "DataManager"],
    deniedRoles: ["Guest", "L1User", "L2User", "ClientIT"]
  },

  // Data Management
  "DataManagement": {
    module: "DataManagement",
    description: "Data management features",
    allowedRoles: ["InstanceAdmin", "DataManager"],
    deniedRoles: ["Guest", "L1User", "L2User", "ClientAdmin", "ClientIT"]
  }
};

/**
 * Role hierarchy - higher roles inherit permissions from lower roles
 */
export const roleHierarchy = {
  "InstanceAdmin": 100,  // Highest - can do everything
  "ClientAdmin": 80,
  "ClientIT": 70,
  "DataManager": 60,
  "L2User": 40,
  "L1User": 20,
  "Guest": 0  // Lowest - minimal access
};

/**
 * Check if a role has access to a module
 */
export function hasModuleAccess(module: string, role: string, strict: boolean = false): boolean {
  const permissions = modulePermissions[module];

  if (!permissions) {
    // If strict is true, missing permissions means access denied.
    // Otherwise, we might default to safe fallback (false).
    console.warn(`No permissions defined for module: ${module}`);
    return false;
  }

  // Check strict explicit denial first
  if (permissions.deniedRoles && permissions.deniedRoles.includes(role)) {
    return false;
  }

  // Check explicit allowance
  if (permissions.allowedRoles.includes(role)) {
    return true;
  }

  // If strict mode is ON, and not explicitly allowed -> Deny
  if (strict) return false;

  // Fallback: If not explicitly denied/allowed, consult hierarchy (Future implementation or default deny)
  return false;
}

/**
 * Get all modules accessible by a role
 */
export function getAccessibleModules(role: string): string[] {
  return Object.keys(modulePermissions).filter(module =>
    hasModuleAccess(module, role)
  );
}

/**
 * Get permission summary for a role
 */
export function getRolePermissions(role: string): {
  role: string;
  accessibleModules: string[];
  deniedModules: string[];
} {
  const accessible: string[] = [];
  const denied: string[] = [];

  Object.keys(modulePermissions).forEach(module => {
    if (hasModuleAccess(module, role)) {
      accessible.push(module);
    } else {
      denied.push(module);
    }
  });

  return {
    role,
    accessibleModules: accessible,
    deniedModules: denied
  };
}
