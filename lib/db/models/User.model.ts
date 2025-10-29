import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IFirm } from './Firm.model';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  image?: string;
  role: 'Admin' | 'Staff'; // Roles within a firm
  firm: mongoose.Types.ObjectId | IFirm;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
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
    password: { type: String },
    image: { type: String, default: '' },
    role: {
      type: String,
      enum: ['Admin', 'Staff'],
      default: 'Staff', // Default to least privilege
    },
    firm: {
      type: Schema.Types.ObjectId,
      ref: 'Firm',
      required: true,
      index: true,
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

// Index for faster queries
UserSchema.index({ email: 1, firm: 1 });
UserSchema.index({ firm: 1, role: 1 });

// Pre-save hook for password hashing
UserSchema.pre('save', async function (next) {
  const user = this as IUser;

  // Only hash the password if it has been modified (or is new)
  if (!user.isModified('password') || !user.password) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
    next();
  } catch (error: unknown) {
    next(error as Error);
  }
});

// Method to compare passwords
UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  const user = this as IUser;
  if (!user.password) return false;
  return bcrypt.compare(candidatePassword, user.password);
};

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
