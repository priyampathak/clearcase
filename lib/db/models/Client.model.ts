import mongoose, { Schema, Document } from 'mongoose';
import { IFirm } from './Firm.model';

export interface IClient extends Document {
  firmId: mongoose.Types.ObjectId | IFirm;
  name: string;
  email: string;
  phone?: string;
  gstin?: string;
  pan?: string;
  address?: string;
  gstStatus: 'active' | 'cancelled' | 'suspended' | 'unknown';
  gstStatusCheckedAt?: Date;
  contactPerson?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ClientSchema = new Schema<IClient>(
  {
    firmId: {
      type: Schema.Types.ObjectId,
      ref: 'Firm',
      required: [true, 'Firm ID is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Client name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: {
      type: String,
      trim: true,
    },
    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format'],
    },
    pan: {
      type: String,
      trim: true,
      uppercase: true,
      match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'],
    },
    address: {
      type: String,
      trim: true,
    },
    gstStatus: {
      type: String,
      enum: ['active', 'cancelled', 'suspended', 'unknown'],
      default: 'unknown',
    },
    gstStatusCheckedAt: {
      type: Date,
    },
    contactPerson: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
ClientSchema.index({ firmId: 1, email: 1 }, { unique: true });
ClientSchema.index({ firmId: 1, name: 1 });
ClientSchema.index({ firmId: 1, gstin: 1 });
ClientSchema.index({ firmId: 1, pan: 1 });
ClientSchema.index({ firmId: 1, isActive: 1 });

// Text index for search
ClientSchema.index({ name: 'text', email: 'text', contactPerson: 'text' });

// Virtual for cases
ClientSchema.virtual('cases', {
  ref: 'Case',
  localField: '_id',
  foreignField: 'clientId',
});

export default mongoose.models.Client || mongoose.model<IClient>('Client', ClientSchema);
