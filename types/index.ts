import { Types } from 'mongoose';
import { Role, CaseStatus, TaskStatus, TaskPriority, DocumentStatus } from '@/constants';

// Base Types
export interface BaseDocument {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// User Types
export interface IUser extends BaseDocument {
  email: string;
  password: string;
  name: string;
  role: Role;
  firmId: Types.ObjectId;
  isActive: boolean;
  lastLogin?: Date;
}

export interface UserWithoutPassword extends Omit<IUser, 'password'> {}

// Firm Types
export interface IFirm extends BaseDocument {
  name: string;
  slug: string; // For subdomain routing (e.g., "mehra-associates")
  contactEmail: string;
  contactPhone?: string;
  address?: string;
  gstin?: string;
  pan?: string;
  logo?: string;
  isActive: boolean;
  subscriptionStatus: 'trial' | 'active' | 'cancelled' | 'expired';
  subscriptionEndDate?: Date;
}

// Client Types
export interface IClient extends BaseDocument {
  firmId: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  gstin?: string;
  pan?: string;
  address?: string;
  gstStatus?: 'active' | 'cancelled' | 'suspended' | 'unknown';
  gstStatusCheckedAt?: Date;
  contactPerson?: string;
  notes?: string;
  isActive: boolean;
}

// Case Types
export interface ICase extends BaseDocument {
  firmId: Types.ObjectId;
  clientId: Types.ObjectId;
  caseNumber: string; // Auto-generated unique identifier
  title: string;
  description?: string;
  status: CaseStatus;
  assignedTo: Types.ObjectId[]; // Array of user IDs
  dueDate?: Date;
  completedDate?: Date;
  priority?: TaskPriority;
  tags?: string[];
  notes?: string;
}

// Task Types
export interface ITask extends BaseDocument {
  firmId: Types.ObjectId;
  caseId: Types.ObjectId;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo: Types.ObjectId; // User ID
  dueDate?: Date;
  completedDate?: Date;
}

// Document Types
export interface IDocument extends BaseDocument {
  firmId: Types.ObjectId;
  caseId: Types.ObjectId;
  uploadedBy: Types.ObjectId; // User ID or null if uploaded by client
  fileName: string;
  originalFileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  status: DocumentStatus;
  category?: string; // e.g., "PAN Card", "Aadhaar", "GST Certificate"
  notes?: string;
  isClientUploaded: boolean;
}

// Activity Log Types
export interface IActivityLog extends BaseDocument {
  firmId: Types.ObjectId;
  userId: Types.ObjectId; // User who performed the action
  action: string; // e.g., "case_created", "document_uploaded", "status_changed"
  entityType: 'case' | 'client' | 'user' | 'document' | 'task';
  entityId: Types.ObjectId;
  changes?: Record<string, any>; // What changed
  ipAddress?: string;
}

// Communication Thread Types
export interface ICommunication extends BaseDocument {
  firmId: Types.ObjectId;
  caseId: Types.ObjectId;
  senderId: Types.ObjectId; // User ID
  senderType: 'staff' | 'client';
  message: string;
  attachments?: string[];
  isRead: boolean;
}

// Portal Link Types (for secure client document upload)
export interface IPortalLink extends BaseDocument {
  firmId: Types.ObjectId;
  caseId: Types.ObjectId;
  token: string; // Unique secure token
  expiresAt: Date;
  isActive: boolean;
  accessCount: number;
  lastAccessedAt?: Date;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
