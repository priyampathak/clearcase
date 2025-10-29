/**
 * Centralized export for all database models
 * This file provides a single point of import for all models
 */

// Core tenant models
export { default as User, type IUser } from './User.model';
export {
  default as Firm,
  type IFirm,
  type IBilling,
  type ISettings,
  type IFeatureOverride,
} from './Firm.model';

// Super admin model (platform owner)
export { default as SuperAdmin, type ISuperAdmin } from './SuperAdmin.model';

// Platform configuration models
export { default as Plan, type IPlan } from './Plan.model';
export { default as Feature, type IFeature } from './Feature.model';

// Business models
export { default as Client, type IClient } from './Client.model';
export { default as Case, type ICase, type IDocument, type IActivity } from './Case.model';
