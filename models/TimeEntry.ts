import mongoose, { Schema, Document } from "mongoose";

export interface TimeEntryDocument extends Document {
  task: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
  description?: string;
  createdAt: Date;
}

const TimeEntrySchema = new Schema<TimeEntryDocument>(
  {
    task: { type: Schema.Types.ObjectId, ref: "Task", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    duration: { type: Number, default: 0 },
    description: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<TimeEntryDocument>("TimeEntry", TimeEntrySchema);
