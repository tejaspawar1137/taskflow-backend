import mongoose, { Schema, Model } from "mongoose";
import { OrganizationDocument } from "../types/organization.types";


const OrganizationSchema = new Schema<OrganizationDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: null,
    },
    logo: {
      type: String,
      default: null,
    },
    website: {
      type: String,
      default: null,
    },
    industry: {
      type: String,
      default: null,
    },
    size: {
      type: String,
      enum: ["1-10", "11-50", "51-200", "201-500", "500+"],
      default: "1-10",
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    settings: {
      timezone: { type: String, default: "UTC" },
      dateFormat: { type: String, default: "MM/DD/YYYY" },
      weekStartsOn: {
        type: String,
        enum: ["sunday", "monday"],
        default: "monday",
      },
      defaultTaskStatus: { type: String, default: "todo" },
      requireTimeTracking: { type: Boolean, default: false },
      allowGuestAccess: { type: Boolean, default: false },
    },
    branding: {
      primaryColor: { type: String, default: "#6366f1" },
      secondaryColor: { type: String, default: "#8b5cf6" },
    },
    subscription: {
      plan: {
        type: String,
        enum: ["free", "starter", "professional", "enterprise"],
        default: "free",
      },
      status: {
        type: String,
        enum: ["active", "past_due", "cancelled"],
        default: "active",
      },
      currentPeriodStart: { type: Date, default: null },
      currentPeriodEnd: { type: Date, default: null },
      stripeCustomerId: { type: String, default: null },
      stripeSubscriptionId: { type: String, default: null },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);


const Organization: Model<OrganizationDocument> =
  mongoose.model<OrganizationDocument>("Organization", OrganizationSchema);

export default Organization;
