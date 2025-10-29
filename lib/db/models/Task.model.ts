import mongoose, { Schema, Model } from 'mongoose';
import { ITask } from '@/types';
import { TASK_STATUS, TASK_PRIORITY } from '@/constants';

const TaskSchema = new Schema<ITask>(
  {
    firmId: {
      type: Schema.Types.ObjectId,
      ref: 'Firm',
      required: [true, 'Firm ID is required'],
      index: true,
    },
    caseId: {
      type: Schema.Types.ObjectId,
      ref: 'Case',
      required: [true, 'Case ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(TASK_STATUS),
      default: TASK_STATUS.TODO,
      required: true,
    },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITY),
      default: TASK_PRIORITY.MEDIUM,
      required: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Assigned user is required'],
      index: true,
    },
    dueDate: {
      type: Date,
    },
    completedDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
TaskSchema.index({ firmId: 1, caseId: 1 });
TaskSchema.index({ firmId: 1, assignedTo: 1, status: 1 });
TaskSchema.index({ dueDate: 1 });

// Pre-save middleware to set completed date
TaskSchema.pre('save', function (next) {
  if (this.isModified('status') && this.status === TASK_STATUS.COMPLETED && !this.completedDate) {
    this.completedDate = new Date();
  }
  next();
});

// Virtuals
TaskSchema.virtual('case', {
  ref: 'Case',
  localField: 'caseId',
  foreignField: '_id',
  justOne: true,
});

TaskSchema.virtual('assignedUser', {
  ref: 'User',
  localField: 'assignedTo',
  foreignField: '_id',
  justOne: true,
});

const Task: Model<ITask> = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);

export default Task;
