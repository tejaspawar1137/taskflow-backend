import { Types, Document } from "mongoose";

/* =======================
   Sub Types
======================= */

export interface ProjectImage {
  url: string | null;
  publicId: string | null;
}

export interface ProjectBudget {
  estimated: number;
  spent: number;
  currency: string;
}

export interface ProjectMember {
  user: Types.ObjectId;
  role: "owner" | "admin" | "member" | "viewer";
  addedAt: Date;
}

export interface TaskStatus {
  name: string;
  color: string;
  order: number;
  isDefault: boolean;
  isFinal: boolean;
}

export interface TaskType {
  name: string;
  icon: string;
  color: string;
}

export interface ProjectSettings {
  taskStatuses: TaskStatus[];
  taskTypes: TaskType[];
  enableTimeTracking: boolean;
  enableComments: boolean;
  enableAttachments: boolean;
  defaultAssignee: Types.ObjectId | null;
  wipLimits: Map<string, number>;
}

export interface ProjectTaskStats {
  total: number;
  active: number;
  overdue: number;
}

export interface ProjectMilestone {
  title: string;
  description?: string | null;
  dueDate?: Date | null;
  progress: number;
  isCompleted: boolean;
}

/* =======================
   Base Attributes (Creation / Update)
======================= */

export interface ProjectAttrs {
  organization: Types.ObjectId;
  owner: Types.ObjectId;

  name: string;
  key: string;
  description?: string | null;

  color?: string;
  icon?: string;
  projectImage?: ProjectImage;

  lead?: Types.ObjectId | null;

  // 🔥 FIXED: status vs priority
  status?: "planning" | "in_progress" | "on_hold" | "completed";
  priority?: "low" | "medium" | "high" | "critical";

  visibility?: "public" | "private";

  startDate?: Date | null;
  dueDate?: Date | null;
  completedAt?: Date | null;

  progress?: number;

  taskStats?: ProjectTaskStats;

  budget?: ProjectBudget;

  tags?: string[];

  members?: ProjectMember[];

  milestones?: ProjectMilestone[];

  settings?: ProjectSettings;

  isArchived?: boolean;
}

/* =======================
   Mongoose Document
======================= */

export interface ProjectDocument extends ProjectAttrs, Document {
  _id: Types.ObjectId;
  taskCounter: number;
  createdAt: Date;
  updatedAt: Date;
}
