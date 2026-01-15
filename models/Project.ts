import mongoose, { Schema, Model } from "mongoose";
import { ProjectDocument } from "../types/project.types";

const ProjectSchema = new Schema<ProjectDocument>(
  {
    // ───────────────────────────────
    // Core Identity
    // ───────────────────────────────
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    key: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: null,
    },

    // ───────────────────────────────
    // Visuals
    // ───────────────────────────────
    color: {
      type: String,
      default: "#6366f1",
    },

    icon: {
      type: String,
      default: "folder",
    },

    projectImage: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
    },

    // ───────────────────────────────
    // Status & Priority (FIXED)
    // ───────────────────────────────
    status: {
      type: String,
      enum: ["planning", "in_progress", "on_hold", "completed"],
      default: "planning",
      index: true,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },

    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },

    // ───────────────────────────────
    // Dates
    // ───────────────────────────────
    startDate: {
      type: Date,
      default: null,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    // ───────────────────────────────
    // Progress & Tasks (UI-Driven)
    // ───────────────────────────────
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    taskStats: {
      total: { type: Number, default: 0 },
      active: { type: Number, default: 0 },
      overdue: { type: Number, default: 0 },
    },

    taskCounter: {
      type: Number,
      default: 0,
    },

    // ───────────────────────────────
    // Budget
    // ───────────────────────────────
    budget: {
      estimated: { type: Number, default: 0 },
      spent: { type: Number, default: 0 },
      currency: { type: String, default: "USD" },
    },

    // ───────────────────────────────
    // People
    // ───────────────────────────────
    lead: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    members: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["owner", "admin", "member", "viewer"],
          default: "member",
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // ───────────────────────────────
    // Tags
    // ───────────────────────────────
    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    // ───────────────────────────────
    // Milestones (Matches UI)
    // ───────────────────────────────
    milestones: [
      {
        title: { type: String, required: true },
        description: { type: String, default: null },
        dueDate: { type: Date, default: null },
        progress: { type: Number, default: 0 },
        isCompleted: { type: Boolean, default: false },
      },
    ],

    // ───────────────────────────────
    // Project Settings
    // ───────────────────────────────
    settings: {
      taskStatuses: [
        {
          name: { type: String, required: true },
          color: { type: String, default: "#6b7280" },
          order: { type: Number, default: 0 },
          isDefault: { type: Boolean, default: false },
          isFinal: { type: Boolean, default: false },
        },
      ],

      taskTypes: [
        {
          name: { type: String, required: true },
          icon: { type: String, default: "circle" },
          color: { type: String, default: "#6b7280" },
        },
      ],

      enableTimeTracking: { type: Boolean, default: true },
      enableComments: { type: Boolean, default: true },
      enableAttachments: { type: Boolean, default: true },

      defaultAssignee: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      wipLimits: {
        type: Map,
        of: Number,
        default: {},
      },
    },
  },
  {
    timestamps: true,
  }
);

const Project: Model<ProjectDocument> = mongoose.model<ProjectDocument>(
  "Project",
  ProjectSchema
);

export default Project;
