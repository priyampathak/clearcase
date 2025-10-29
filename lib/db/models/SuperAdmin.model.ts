import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// This could be expanded later to 'Support', 'Developer', etc.
type SuperAdminRole = 'Super Admin';

export interface ISuperAdmin extends Document {
  name: string;
  email: string;
  password: string; // Always required for Super Admins
  role: SuperAdminRole;
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const SuperAdminSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/.+\@.+\..+/, 'Please fill a valid email address.'],
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['Super Admin'],
      default: 'Super Admin',
    },
    isActive: { type: Boolean, default: true },
    twoFactorEnabled: { type: Boolean, default: false }, // Recommended for high-privilege accounts
    twoFactorSecret: { type: String, select: false }, // Don't return in queries by default
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// Index for faster queries
SuperAdminSchema.index({ email: 1 });

// Pre-save hook for password hashing - ESSENTIAL for Super Admins
SuperAdminSchema.pre('save', async function (next) {
  const superAdmin = this as ISuperAdmin;

  // Only hash the password if it has been modified (or is new)
  if (!superAdmin.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(12); // Higher work factor for super admins
    superAdmin.password = await bcrypt.hash(superAdmin.password, salt);
    next();
  } catch (error: unknown) {
    next(error as Error);
  }
});

// Method to compare passwords
SuperAdminSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  const superAdmin = this as ISuperAdmin;
  return bcrypt.compare(candidatePassword, superAdmin.password);
};

export default mongoose.models.SuperAdmin ||
  mongoose.model<ISuperAdmin>('SuperAdmin', SuperAdminSchema);
