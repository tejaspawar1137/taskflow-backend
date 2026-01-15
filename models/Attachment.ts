import mongoose, { Schema, Document } from "mongoose";

export interface AttachmentDocument extends Document {
  task?: mongoose.Types.ObjectId;
  project?: mongoose.Types.ObjectId;
  uploader: mongoose.Types.ObjectId;
  filename: string;
  url: string;
  publicId?: string;
  mimetype: string;
  size: number;
  createdAt: Date;
}

const AttachmentSchema = new Schema<AttachmentDocument>(
  {
    task: { type: Schema.Types.ObjectId, ref: "Task", index: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", index: true },
    uploader: { type: Schema.Types.ObjectId, ref: "User", required: true },
    filename: { type: String, required: true },
    url: { type: String, required: true },
    publicId: { type: String },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<AttachmentDocument>("Attachment", AttachmentSchema);
