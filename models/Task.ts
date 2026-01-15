import mongoose, { Schema, Model } from "mongoose";
import { TaskDocument } from "../types/tasks.types";

const TaskSchema = new Schema<TaskDocument>(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },

    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    taskKey: {
      type: String,
      required: true,
      trim: true, // e.g. TAS-123
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: null,
    },

    type: {
      type: String,
      enum: ["FEA", "BUG", "ENH"],
      default: "FEA",
    },

    status: {
      type: String,
      required: true, // must match project.settings.taskStatuses
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },

    assignee: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dueDate: {
      type: Date,
      default: null,
    },

    storyPoints: {
      type: Number,
      default: null,
    },

    sprint: {
      type: Schema.Types.ObjectId,
      ref: "Sprint",
      default: null,
    },

    labels: [
      {
        type: String,
        trim: true,
      },
    ],
    parent: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },
    linkedTasks: [
      {
        task: { type: Schema.Types.ObjectId, ref: "Task" },
        type: { type: String, default: "relates_to" },
      },
    ],
    taskCounter: {
  type: Number,
  default: 0
}
,

    timeTracking: {
      estimated: { type: Number, default: 0 }, // minutes
      logged: { type: Number, default: 0 },
    },

    watchers: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

/* Prevent duplicate taskKey per project */
TaskSchema.index({ project: 1, taskKey: 1 }, { unique: true });

const Task: Model<TaskDocument> = mongoose.model("Task", TaskSchema);
export default Task;
