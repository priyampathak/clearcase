/**
 * Role-Based Access Control (RBAC) System
 *
 * This module provides utilities to check user permissions based on their role
 * within their firm.
 */

import { IUser } from '../db/models/User.model';
import { ISuperAdmin } from '../db/models/SuperAdmin.model';

// Define permissions for each role
export const PERMISSIONS = {
  // Firm Admin permissions
  ADMIN: {
    // User management
    CREATE_USER: true,
    UPDATE_USER: true,
    DELETE_USER: true,
    VIEW_ALL_USERS: true,

    // Client management
    CREATE_CLIENT: true,
    UPDATE_CLIENT: true,
    DELETE_CLIENT: true,
    VIEW_ALL_CLIENTS: true,

    // Case management
    CREATE_CASE: true,
    UPDATE_CASE: true,
    DELETE_CASE: true,
    VIEW_ALL_CASES: true,
    ASSIGN_CASE: true,

    // Firm settings
    UPDATE_FIRM_SETTINGS: true,
    VIEW_BILLING: true,
    UPDATE_BILLING: true,

    // Reports
    VIEW_REPORTS: true,
    EXPORT_DATA: true,
  },

  // Staff permissions (more limited)
  STAFF: {
    // User management - limited
    CREATE_USER: false,
    UPDATE_USER: false,
    DELETE_USER: false,
    VIEW_ALL_USERS: true,

    // Client management - limited
    CREATE_CLIENT: true,
    UPDATE_CLIENT: true,
    DELETE_CLIENT: false, // Can't delete clients
    VIEW_ALL_CLIENTS: true,

    // Case management
    CREATE_CASE: true,
    UPDATE_CASE: true,
    DELETE_CASE: false, // Can't delete cases
    VIEW_ALL_CASES: false, // Can only view assigned cases
    ASSIGN_CASE: false, // Can't assign cases to others

    // Firm settings - read-only
    UPDATE_FIRM_SETTINGS: false,
    VIEW_BILLING: false,
    UPDATE_BILLING: false,

    // Reports - limited
    VIEW_REPORTS: true,
    EXPORT_DATA: false,
  },
} as const;

// Super Admin has ALL permissions
export const SUPER_ADMIN_PERMISSIONS = {
  // Platform management
  MANAGE_ALL_FIRMS: true,
  MANAGE_PLANS: true,
  MANAGE_FEATURES: true,
  MANAGE_SUPER_ADMINS: true,

  // Impersonation
  IMPERSONATE_USER: true,

  // System
  VIEW_SYSTEM_LOGS: true,
  VIEW_ANALYTICS: true,

  // All firm-level permissions
  ...PERMISSIONS.ADMIN,
} as const;

export type PermissionKey = keyof typeof PERMISSIONS.ADMIN;
export type SuperAdminPermissionKey = keyof typeof SUPER_ADMIN_PERMISSIONS;

/**
 * Check if a user has a specific permission
 *
 * @param user - The user object (IUser or ISuperAdmin)
 * @param permission - The permission to check
 * @returns boolean - True if user has the permission
 */
export function hasPermission(
  user: IUser | ISuperAdmin,
  permission: PermissionKey | SuperAdminPermissionKey
): boolean {
  // Check if it's a Super Admin
  if ('role' in user && user.role === 'Super Admin') {
    return SUPER_ADMIN_PERMISSIONS[permission as SuperAdminPermissionKey] || false;
  }

  // Check firm user permissions
  const firmUser = user as IUser;
  const rolePermissions = PERMISSIONS[firmUser.role];

  if (!rolePermissions) {
    return false;
  }

  return rolePermissions[permission as PermissionKey] || false;
}

/**
 * Check if a user is an Admin of their firm
 *
 * @param user - The user object
 * @returns boolean
 */
export function isAdmin(user: IUser): boolean {
  return user.role === 'Admin';
}

/**
 * Check if a user is a Super Admin
 *
 * @param user - The user object
 * @returns boolean
 */
export function isSuperAdmin(user: IUser | ISuperAdmin): boolean {
  return 'role' in user && user.role === 'Super Admin';
}

/**
 * Middleware helper to require a specific permission
 * Usage: requirePermission(user, 'CREATE_USER');
 *
 * @param user - The user object
 * @param permission - The required permission
 * @throws Error if permission is denied
 */
export function requirePermission(
  user: IUser | ISuperAdmin,
  permission: PermissionKey | SuperAdminPermissionKey
): void {
  if (!hasPermission(user, permission)) {
    throw new Error(
      `Access denied: You do not have permission to perform this action (${permission})`
    );
  }
}

/**
 * Middleware helper to require admin role
 * Usage: requireAdmin(user);
 *
 * @param user - The user object
 * @throws Error if user is not an admin
 */
export function requireAdmin(user: IUser): void {
  if (!isAdmin(user) && !isSuperAdmin(user)) {
    throw new Error('Access denied: Admin privileges required');
  }
}

/**
 * Middleware helper to require super admin role
 * Usage: requireSuperAdmin(user);
 *
 * @param user - The user object
 * @throws Error if user is not a super admin
 */
export function requireSuperAdmin(user: IUser | ISuperAdmin): void {
  if (!isSuperAdmin(user)) {
    throw new Error('Access denied: Super Admin privileges required');
  }
}

/**
 * Check if a user can access a specific resource
 * (e.g., can staff view a case they're not assigned to?)
 *
 * @param user - The user object
 * @param resourceOwnerId - The ID of the resource owner (e.g., case assignee)
 * @returns boolean
 */
export function canAccessResource(user: IUser, resourceOwnerId: string): boolean {
  // Admins and Super Admins can access everything
  if (isAdmin(user) || isSuperAdmin(user)) {
    return true;
  }

  // Staff can only access their own resources
  return user._id.toString() === resourceOwnerId;
}

/**
 * Get all permissions for a user's role
 *
 * @param user - The user object
 * @returns Object with all permissions
 */
export function getUserPermissions(user: IUser | ISuperAdmin): Record<string, boolean> {
  if (isSuperAdmin(user)) {
    return SUPER_ADMIN_PERMISSIONS;
  }

  const firmUser = user as IUser;
  return PERMISSIONS[firmUser.role] || {};
}
