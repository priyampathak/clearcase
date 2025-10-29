import mongoose, { Schema, Document } from 'mongoose';
import { CASE_STATUS, TASK_PRIORITY } from '@/constants';
import { IFirm } from './Firm.model';
import { IClient } from './Client.model';
import { IUser } from './User.model';

export interface IDocument {
  name: string;
  url: string;
  type: string;
  size: number;
  uploadedAt: Date;
  uploadedBy: mongoose.Types.ObjectId | IUser;
}

export interface IActivity {
  type: string;
  description: string;
  performedBy: mongoose.Types.ObjectId | IUser;
  performedAt: Date;
  metadata?: Record<string, unknown>;
}

export interface ICase extends Document {
  firmId: mongoose.Types.ObjectId | IFirm;
  clientId: mongoose.Types.ObjectId | IClient;
  caseNumber: string;
  title: string;
  description?: string;
  status: string;
  assignedTo: (mongoose.Types.ObjectId | IUser)[];
  dueDate?: Date;
  completedDate?: Date;
  priority: string;
  tags: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CaseSchema = new Schema<ICase>(
  {
    firmId: {
      type: Schema.Types.ObjectId,
      ref: 'Firm',
      required: [true, 'Firm ID is required'],
      index: true,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: 'Client',
      required: [true, 'Client ID is required'],
      index: true,
    },
    caseNumber: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Case title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(CASE_STATUS),
      default: CASE_STATUS.PENDING_DOCS,
      required: true,
    },
    assignedTo: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    dueDate: {
      type: Date,
    },
    completedDate: {
      type: Date,
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: TASK_PRIORITY.MEDIUM,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
CaseSchema.index({ firmId: 1, caseNumber: 1 }, { unique: true });
CaseSchema.index({ firmId: 1, clientId: 1 });
CaseSchema.index({ firmId: 1, status: 1 });
CaseSchema.index({ firmId: 1, assignedTo: 1 });
CaseSchema.index({ dueDate: 1 });

// Text index for search
CaseSchema.index({ title: 'text', description: 'text', caseNumber: 'text' });

// Pre-save middleware to generate case number
CaseSchema.pre('save', async function (next) {
  if (!this.caseNumber) {
    // Generate case number: CASE-YYYYMMDD-XXXX
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    // Find the count of cases created today for this firm
    const todayStart = new Date(date.setHours(0, 0, 0, 0));
    const todayEnd = new Date(date.setHours(23, 59, 59, 999));

    const count = await mongoose.models.Case.countDocuments({
      firmId: this.firmId,
      createdAt: { $gte: todayStart, $lte: todayEnd },
    });

    const sequence = String(count + 1).padStart(4, '0');
    this.caseNumber = `CASE-${year}${month}${day}-${sequence}`;
  }
  next();
});

// Pre-save middleware to set completed date
CaseSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === CASE_STATUS.COMPLETED && !this.completedDate) {
    this.completedDate = new Date();
  }
  next();
});

// Virtuals
CaseSchema.virtual('client', {
  ref: 'Client',
  localField: 'clientId',
  foreignField: '_id',
  justOne: true,
});

CaseSchema.virtual('assignedUsers', {
  ref: 'User',
  localField: 'assignedTo',
  foreignField: '_id',
});

CaseSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'caseId',
});

CaseSchema.virtual('documents', {
  ref: 'Document',
  localField: '_id',
  foreignField: 'caseId',
});

export default mongoose.models.Case || mongoose.model<ICase>('Case', CaseSchema);
