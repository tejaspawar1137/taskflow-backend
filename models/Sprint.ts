import mongoose, { Schema, Document } from "mongoose";

export interface SprintDocument extends Document {
  project: mongoose.Types.ObjectId;
  name: string;
  goal?: string;
  startDate: Date;
  endDate: Date;
  status: "active" | "completed" | "planned";
  createdAt: Date;
  updatedAt: Date;
}

const SprintSchema = new Schema<SprintDocument>(
  {
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    name: { type: String, required: true, trim: true },
    goal: { type: String },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["active", "completed", "planned"],
      default: "planned",
    },
  },
  { timestamps: true }
);

export default mongoose.model<SprintDocument>("Sprint", SprintSchema);
