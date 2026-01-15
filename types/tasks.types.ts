import { Types, Document } from "mongoose";

export interface TimeTracking {
  estimated: number;
  logged: number;
}

export interface TaskAttrs {
  organization: Types.ObjectId;
  project: Types.ObjectId;
  taskKey: string;

  title: string;
  description?: string | null;

  type?: "FEA" | "BUG" | "ENH";
  status: string;
  priority?: "low" | "medium" | "high" | "critical";

  assignee?: Types.ObjectId | null;
  reporter: Types.ObjectId;

  dueDate?: Date | null;
  storyPoints?: number | null;
  sprint?: Types.ObjectId | null;

  labels?: string[];
  watchers?: Types.ObjectId[];
  parent?: Types.ObjectId | null;
  linkedTasks?: { task: Types.ObjectId; type: string }[];

  timeTracking?: TimeTracking;
  taskCounter: number;
  isArchived?: boolean;
}

export interface TaskDocument extends TaskAttrs, Document {
  createdAt: Date;
  updatedAt: Date;
}
