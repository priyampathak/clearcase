import mongoose, { Schema, Document } from 'mongoose';

export interface IPlan extends Document {
  name: string;
  description?: string;
  price: number; // Stored in paise/cents
  stripePriceId: string;
  features: string[];
  limits: {
    maxUsers: number;
    maxStorageGB: number;
    maxClients?: number;
    maxCases?: number;
  };
  isPublic: boolean; // Can users see this on the pricing page?
  createdAt: Date;
  updatedAt: Date;
}

const PlanSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    stripePriceId: {
      type: String,
      required: true,
      unique: true,
    },
    features: {
      type: [String],
      default: [],
    },
    limits: {
      maxUsers: { type: Number, default: 5 },
      maxStorageGB: { type: Number, default: 10 },
      maxClients: { type: Number, default: 100 },
      maxCases: { type: Number, default: 500 },
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Indexes for faster queries
PlanSchema.index({ name: 1 });
PlanSchema.index({ isPublic: 1 });

export default mongoose.models.Plan || mongoose.model<IPlan>('Plan', PlanSchema);
