import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './User.model';
import { IPlan } from './Plan.model';

// Interface for the embedded billing object
export interface IBilling {
  stripeCustomerId?: string;
  subscriptionId?: string;
  status: 'active' | 'trialing' | 'past_due' | 'canceled';
  currentPeriodEnd?: Date;
}

// Interface for the embedded settings object
export interface ISettings {
  logoUrl?: string;
  timezone: string;
  dateFormat: string;
  locale?: string;
}

// Interface for feature overrides
export interface IFeatureOverride {
  featureName: string;
  isEnabled: boolean;
}

export interface IFirm extends Document {
  name: string;
  subdomain: string;
  owner: mongoose.Types.ObjectId | IUser;
  plan: mongoose.Types.ObjectId | IPlan;
  billing: IBilling;
  settings: ISettings;
  featureOverrides: IFeatureOverride[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FirmSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    subdomain: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-z0-9-]+$/,
        'Subdomain can only contain lowercase letters, numbers, and hyphens.',
      ],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    plan: {
      type: Schema.Types.ObjectId,
      ref: 'Plan',
    },
    billing: {
      stripeCustomerId: { type: String, unique: true, sparse: true },
      subscriptionId: { type: String },
      status: {
        type: String,
        enum: ['active', 'trialing', 'past_due', 'canceled'],
        default: 'trialing',
      },
      currentPeriodEnd: { type: Date },
    },
    settings: {
      logoUrl: { type: String, default: '' },
      timezone: { type: String, default: 'Asia/Kolkata' },
      dateFormat: { type: String, default: 'DD-MM-YYYY' },
      locale: { type: String, default: 'en-IN' },
    },
    featureOverrides: {
      type: [
        {
          _id: false, // Don't add _id to sub-documents in this array
          featureName: { type: String, required: true },
          isEnabled: { type: Boolean, required: true },
        },
      ],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Indexes for faster queries
FirmSchema.index({ subdomain: 1 });
FirmSchema.index({ owner: 1 });
FirmSchema.index({ plan: 1 });
FirmSchema.index({ isActive: 1 });
FirmSchema.index({ 'billing.status': 1 });

// Pre-save validation to ensure subdomain is valid
FirmSchema.pre('save', function (next) {
  const firm = this as IFirm;

  // Reserved subdomains
  const reservedSubdomains = [
    'www',
    'api',
    'admin',
    'app',
    'mail',
    'ftp',
    'localhost',
    'clearcase',
    'support',
    'help',
    'blog',
    'docs',
    'status',
  ];

  if (reservedSubdomains.includes(firm.subdomain)) {
    return next(new Error(`Subdomain "${firm.subdomain}" is reserved and cannot be used.`));
  }

  next();
});

export default mongoose.models.Firm || mongoose.model<IFirm>('Firm', FirmSchema);
