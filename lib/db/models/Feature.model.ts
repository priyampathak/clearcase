import mongoose, { Schema, Document } from 'mongoose';

export interface IFeature extends Document {
  name: string; // The programmatic key, e.g., "ai-assistant"
  uiName: string; // The user-facing name, e.g., "AI Assistant"
  description: string;
  category?: string; // e.g., "Core", "Premium", "AI"
  isEnabledGlobally: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FeatureSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    uiName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: 'Core',
      trim: true,
    },
    isEnabledGlobally: {
      type: Boolean,
      default: false, // New features are OFF by default
    },
  },
  { timestamps: true }
);

// Indexes for faster queries
FeatureSchema.index({ name: 1 });
FeatureSchema.index({ isEnabledGlobally: 1 });

export default mongoose.models.Feature || mongoose.model<IFeature>('Feature', FeatureSchema);
