import mongoose, { Schema, Document } from "mongoose";

export interface ActivityDocument extends Document {
  task?: mongoose.Types.ObjectId;
  project?: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  action: string;
  details?: any;
  createdAt: Date;
}

const ActivitySchema = new Schema<ActivityDocument>(
  {
    task: { type: Schema.Types.ObjectId, ref: "Task", index: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export default mongoose.model<ActivityDocument>("Activity", ActivitySchema);
