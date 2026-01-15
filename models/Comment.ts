import mongoose, { Schema, Document } from "mongoose";

export interface CommentDocument extends Document {
  task: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  content: string;
  isEdited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<CommentDocument>(
  {
    task: { type: Schema.Types.ObjectId, ref: "Task", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    isEdited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<CommentDocument>("Comment", CommentSchema);
