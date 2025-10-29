/**
 * Centralized export for all permission utilities
 */

// Feature-based access control
export {
  hasFeatureAccess,
  getFirmFeatures,
  checkLimit,
  getFirmPlan,
  requireFeature,
  requireLimit,
} from './featureAccess';

// Role-based access control
export {
  PERMISSIONS,
  SUPER_ADMIN_PERMISSIONS,
  hasPermission,
  isAdmin,
  isSuperAdmin,
  requirePermission,
  requireAdmin,
  requireSuperAdmin,
  canAccessResource,
  getUserPermissions,
  type PermissionKey,
  type SuperAdminPermissionKey,
} from './roleAccess';
