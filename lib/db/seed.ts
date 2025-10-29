/**
 * Database Seed Script
 * Run with: npm run db:seed
 *
 * This script seeds the database with:
 * 1. Super Admin account
 * 2. Subscription Plans
 * 3. Feature Flags
 * 4. Sample Firm (for development)
 */

// Load environment variables
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env.development') });

import mongoose from 'mongoose';
import dbConnect from './dbConnect';
import SuperAdmin from './models/SuperAdmin.model';
import Plan from './models/Plan.model';
import Feature from './models/Feature.model';
import Firm from './models/Firm.model';
import User from './models/User.model';

async function seed() {
  try {
    await dbConnect();
    console.log('✅ Connected to MongoDB');

    // 1. Create Super Admins
    console.log('\n📝 Creating Super Admins...');

    // Default Super Admin
    const existingSuperAdmin = await SuperAdmin.findOne({ email: 'admin@clearcase.com' });
    if (!existingSuperAdmin) {
      const superAdmin = await SuperAdmin.create({
        name: 'Super Admin',
        email: 'admin@clearcase.com',
        password: 'Admin@123', // This will be hashed by pre-save hook
        role: 'Super Admin',
        isActive: true,
        twoFactorEnabled: false,
      });
      console.log('✅ Super Admin created:', superAdmin.email);
      console.log('   Password: Admin@123 (change this immediately!)');
    } else {
      console.log('ℹ️  Super Admin already exists: admin@clearcase.com');
    }

    // Priyam's Super Admin Account
    const existingPriyamAdmin = await SuperAdmin.findOne({ email: 'priyam@clearcase.com' });
    if (!existingPriyamAdmin) {
      const priyamAdmin = await SuperAdmin.create({
        name: 'Priyam Pathak',
        email: 'priyam@clearcase.com',
        password: '1234', // This will be hashed by pre-save hook
        role: 'Super Admin',
        isActive: true,
        twoFactorEnabled: false,
      });
      console.log('✅ Super Admin created:', priyamAdmin.email);
      console.log('   Password: 1234');
    } else {
      console.log('ℹ️  Super Admin already exists: priyam@clearcase.com');
    }

    // 2. Create Features
    console.log('\n📝 Creating Features...');
    const features = [
      {
        name: 'case-management',
        uiName: 'Case Management',
        description: 'Core case tracking and management functionality',
        category: 'Core',
        isEnabledGlobally: true,
      },
      {
        name: 'client-portal',
        uiName: 'Client Portal',
        description: 'Secure portal for clients to view case updates and upload documents',
        category: 'Core',
        isEnabledGlobally: true,
      },
      {
        name: 'document-management',
        uiName: 'Document Management',
        description: 'Upload, organize, and manage case documents',
        category: 'Core',
        isEnabledGlobally: true,
      },
      {
        name: 'task-automation',
        uiName: 'Task Automation',
        description: 'Automated task creation and deadline reminders',
        category: 'Premium',
        isEnabledGlobally: true,
      },
      {
        name: 'ai-assistant',
        uiName: 'AI Assistant',
        description: 'AI-powered assistance for case research and document drafting',
        category: 'AI',
        isEnabledGlobally: false, // Launch later
      },
      {
        name: 'advanced-reporting',
        uiName: 'Advanced Reporting',
        description: 'Detailed analytics and custom reports',
        category: 'Premium',
        isEnabledGlobally: true,
      },
      {
        name: 'team-collaboration',
        uiName: 'Team Collaboration',
        description: 'Internal chat, comments, and mentions',
        category: 'Core',
        isEnabledGlobally: true,
      },
      {
        name: 'api-access',
        uiName: 'API Access',
        description: 'RESTful API for integrations',
        category: 'Premium',
        isEnabledGlobally: true,
      },
    ];

    for (const feature of features) {
      const existing = await Feature.findOne({ name: feature.name });
      if (!existing) {
        await Feature.create(feature);
        console.log(`✅ Feature created: ${feature.uiName}`);
      } else {
        console.log(`ℹ️  Feature already exists: ${feature.uiName}`);
      }
    }

    // 3. Create Plans
    console.log('\n📝 Creating Subscription Plans...');
    const plans = [
      {
        name: 'Starter',
        description: 'Perfect for solo practitioners and small firms just getting started',
        price: 99900, // ₹999 in paise
        stripePriceId: 'price_starter_dev', // Replace with actual Stripe Price ID
        features: ['case-management', 'client-portal', 'document-management', 'team-collaboration'],
        limits: {
          maxUsers: 3,
          maxStorageGB: 5,
          maxClients: 50,
          maxCases: 200,
        },
        isPublic: true,
      },
      {
        name: 'Professional',
        description: 'For growing firms with multiple team members',
        price: 249900, // ₹2499 in paise
        stripePriceId: 'price_professional_dev',
        features: [
          'case-management',
          'client-portal',
          'document-management',
          'team-collaboration',
          'task-automation',
          'advanced-reporting',
        ],
        limits: {
          maxUsers: 10,
          maxStorageGB: 25,
          maxClients: 200,
          maxCases: 1000,
        },
        isPublic: true,
      },
      {
        name: 'Enterprise',
        description: 'For large firms with advanced needs',
        price: 499900, // ₹4999 in paise
        stripePriceId: 'price_enterprise_dev',
        features: [
          'case-management',
          'client-portal',
          'document-management',
          'team-collaboration',
          'task-automation',
          'advanced-reporting',
          'api-access',
        ],
        limits: {
          maxUsers: 50,
          maxStorageGB: 100,
          maxClients: 1000,
          maxCases: 10000,
        },
        isPublic: true,
      },
      {
        name: 'Trial',
        description: '14-day trial with full access',
        price: 0,
        stripePriceId: 'price_trial_dev',
        features: ['case-management', 'client-portal', 'document-management', 'team-collaboration'],
        limits: {
          maxUsers: 2,
          maxStorageGB: 1,
          maxClients: 10,
          maxCases: 20,
        },
        isPublic: false, // Not shown on pricing page
      },
    ];

    for (const plan of plans) {
      const existing = await Plan.findOne({ name: plan.name });
      if (!existing) {
        await Plan.create(plan);
        console.log(`✅ Plan created: ${plan.name} - ₹${plan.price / 100}`);
      } else {
        console.log(`ℹ️  Plan already exists: ${plan.name}`);
      }
    }

    // 4. Create Sample Firm for Development
    console.log('\n📝 Creating Sample Firm for Development...');
    const existingFirm = await Firm.findOne({ subdomain: 'demo' });

    if (!existingFirm) {
      // Get the Trial plan
      const trialPlan = await Plan.findOne({ name: 'Trial' });

      // Create sample firm owner
      const firmOwner = await User.create({
        name: 'Demo Owner',
        email: 'owner@demo.clearcase.com',
        password: 'Demo@123', // Will be hashed
        role: 'Admin',
        firm: new mongoose.Types.ObjectId(), // Temporary, will update
        isActive: true,
      });

      // Create sample firm
      const firm = await Firm.create({
        name: 'Demo Firm',
        subdomain: 'demo',
        owner: firmOwner._id,
        plan: trialPlan?._id,
        billing: {
          status: 'trialing',
          currentPeriodEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
        },
        settings: {
          logoUrl: '',
          timezone: 'Asia/Kolkata',
          dateFormat: 'DD-MM-YYYY',
          locale: 'en-IN',
        },
        isActive: true,
      });

      // Update firm owner with correct firm reference
      firmOwner.firm = firm._id;
      await firmOwner.save();

      console.log('✅ Sample Firm created: demo.clearcase.com');
      console.log('   Owner Email: owner@demo.clearcase.com');
      console.log('   Password: Demo@123');

      // Create a sample staff user
      await User.create({
        name: 'Demo Staff',
        email: 'staff@demo.clearcase.com',
        password: 'Demo@123',
        role: 'Staff',
        firm: firm._id,
        isActive: true,
      });

      console.log('✅ Sample Staff created: staff@demo.clearcase.com');
      console.log('   Password: Demo@123');
    } else {
      console.log('ℹ️  Sample Firm already exists');
    }

    console.log('\n🎉 Database seeding completed successfully!\n');
    console.log('📋 Summary:');
    console.log('   Super Admin (Default): admin@clearcase.com / Admin@123');
    console.log('   Super Admin (Priyam): priyam@clearcase.com / 1234');
    console.log('   Demo Firm: demo.clearcase.com');
    console.log('   Demo Owner: owner@demo.clearcase.com / Demo@123');
    console.log('   Demo Staff: staff@demo.clearcase.com / Demo@123');
    console.log('\n⚠️  Remember to change these default passwords!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();
