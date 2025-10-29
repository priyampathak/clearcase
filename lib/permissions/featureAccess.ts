/**
 * Feature Access & Entitlement System
 *
 * This module provides utilities to check if a firm has access to specific features
 * based on their subscription plan and feature overrides.
 */

import { IFirm } from '../db/models/Firm.model';
import { IPlan } from '../db/models/Plan.model';
import { IFeature } from '../db/models/Feature.model';
import Feature from '../db/models/Feature.model';
import Plan from '../db/models/Plan.model';
import Firm from '../db/models/Firm.model';
import mongoose from 'mongoose';

/**
 * Check if a feature is enabled for a specific firm
 *
 * Logic:
 * 1. Check if feature is globally disabled (kill-switch)
 * 2. Check if firm has a feature override
 * 3. Check if feature is included in firm's plan
 *
 * @param firmId - The firm's ObjectId
 * @param featureName - The programmatic feature name (e.g., "ai-assistant")
 * @returns Promise<boolean> - True if firm has access to the feature
 */
export async function hasFeatureAccess(
  firmId: string | mongoose.Types.ObjectId,
  featureName: string
): Promise<boolean> {
  try {
    // 1. Check if feature exists and is globally enabled
    const feature = await Feature.findOne({ name: featureName });

    if (!feature) {
      console.warn(`Feature "${featureName}" not found in database`);
      return false;
    }

    // If feature is globally disabled, no one has access (kill-switch)
    if (!feature.isEnabledGlobally) {
      return false;
    }

    // 2. Get firm with populated plan
    const firm = await Firm.findById(firmId).populate<{ plan: IPlan }>('plan');

    if (!firm) {
      console.warn(`Firm "${firmId}" not found`);
      return false;
    }

    // If firm is inactive, deny access
    if (!firm.isActive) {
      return false;
    }

    // 3. Check firm-specific feature overrides first
    const override = firm.featureOverrides?.find((fo) => fo.featureName === featureName);

    if (override !== undefined) {
      return override.isEnabled;
    }

    // 4. Check if feature is included in firm's plan
    if (!firm.plan) {
      // No plan assigned, deny access
      return false;
    }

    const plan = firm.plan as IPlan;
    return plan.features.includes(featureName);
  } catch (error) {
    console.error('Error checking feature access:', error);
    return false;
  }
}

/**
 * Get all features accessible by a firm
 *
 * @param firmId - The firm's ObjectId
 * @returns Promise<string[]> - Array of feature names the firm has access to
 */
export async function getFirmFeatures(firmId: string | mongoose.Types.ObjectId): Promise<string[]> {
  try {
    const firm = await Firm.findById(firmId).populate<{ plan: IPlan }>('plan');

    if (!firm || !firm.plan) {
      return [];
    }

    // Get globally enabled features
    const globalFeatures = await Feature.find({ isEnabledGlobally: true });
    const globalFeatureNames = globalFeatures.map((f) => f.name);

    // Start with plan features (filtered by global enabled)
    const plan = firm.plan as IPlan;
    let features = plan.features.filter((f) => globalFeatureNames.includes(f));

    // Apply firm-specific overrides
    if (firm.featureOverrides && firm.featureOverrides.length > 0) {
      firm.featureOverrides.forEach((override) => {
        if (override.isEnabled && !features.includes(override.featureName)) {
          // Add feature if override enables it
          if (globalFeatureNames.includes(override.featureName)) {
            features.push(override.featureName);
          }
        } else if (!override.isEnabled && features.includes(override.featureName)) {
          // Remove feature if override disables it
          features = features.filter((f) => f !== override.featureName);
        }
      });
    }

    return features;
  } catch (error) {
    console.error('Error getting firm features:', error);
    return [];
  }
}

/**
 * Check if a firm has reached a specific limit
 *
 * @param firmId - The firm's ObjectId
 * @param limitType - The type of limit (e.g., "maxUsers", "maxStorageGB")
 * @param currentValue - The current value to check against the limit
 * @returns Promise<{allowed: boolean, limit: number, current: number}>
 */
export async function checkLimit(
  firmId: string | mongoose.Types.ObjectId,
  limitType: 'maxUsers' | 'maxStorageGB' | 'maxClients' | 'maxCases',
  currentValue: number
): Promise<{ allowed: boolean; limit: number; current: number }> {
  try {
    const firm = await Firm.findById(firmId).populate<{ plan: IPlan }>('plan');

    if (!firm || !firm.plan) {
      return { allowed: false, limit: 0, current: currentValue };
    }

    const plan = firm.plan as IPlan;
    const limit = plan.limits[limitType] || 0;

    return {
      allowed: currentValue < limit,
      limit,
      current: currentValue,
    };
  } catch (error) {
    console.error('Error checking limit:', error);
    return { allowed: false, limit: 0, current: currentValue };
  }
}

/**
 * Get firm's current plan details with limits
 *
 * @param firmId - The firm's ObjectId
 * @returns Promise<IPlan | null>
 */
export async function getFirmPlan(firmId: string | mongoose.Types.ObjectId): Promise<IPlan | null> {
  try {
    const firm = await Firm.findById(firmId).populate<{ plan: IPlan }>('plan');
    return firm?.plan ? (firm.plan as IPlan) : null;
  } catch (error) {
    console.error('Error getting firm plan:', error);
    return null;
  }
}

/**
 * Middleware helper to check feature access in API routes
 * Usage: await requireFeature(firmId, 'ai-assistant');
 *
 * @param firmId - The firm's ObjectId
 * @param featureName - The feature to check
 * @throws Error if access is denied
 */
export async function requireFeature(
  firmId: string | mongoose.Types.ObjectId,
  featureName: string
): Promise<void> {
  const hasAccess = await hasFeatureAccess(firmId, featureName);

  if (!hasAccess) {
    throw new Error(
      `Access denied: Your plan does not include the "${featureName}" feature. Please upgrade your subscription.`
    );
  }
}

/**
 * Middleware helper to check limits in API routes
 * Usage: await requireLimit(firmId, 'maxUsers', currentUserCount);
 *
 * @param firmId - The firm's ObjectId
 * @param limitType - The type of limit
 * @param currentValue - Current value
 * @throws Error if limit is exceeded
 */
export async function requireLimit(
  firmId: string | mongoose.Types.ObjectId,
  limitType: 'maxUsers' | 'maxStorageGB' | 'maxClients' | 'maxCases',
  currentValue: number
): Promise<void> {
  const { allowed, limit } = await checkLimit(firmId, limitType, currentValue);

  if (!allowed) {
    throw new Error(
      `Limit exceeded: You have reached your plan's ${limitType} limit of ${limit}. Please upgrade your subscription.`
    );
  }
}
