import { Types, Document } from "mongoose";

/* =======================
   Sub-types
======================= */

export interface OrganizationSettings {
  timezone: string;
  dateFormat: string;
  weekStartsOn: "sunday" | "monday";
  defaultTaskStatus: string;
  requireTimeTracking: boolean;
  allowGuestAccess: boolean;
}

export interface OrganizationBranding {
  primaryColor: string;
  secondaryColor: string;
}

export interface OrganizationSubscription {
  plan: "free" | "starter" | "professional" | "enterprise";
  status: "active" | "past_due" | "cancelled";
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
}

/* =======================
   Base Attributes
======================= */

export interface OrganizationAttrs {
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  website?: string | null;
  industry?: string | null;
  size?: "1-10" | "11-50" | "51-200" | "201-500" | "500+";
  owner: Types.ObjectId;
  settings?: OrganizationSettings;
  branding?: OrganizationBranding;
  subscription?: OrganizationSubscription;
  isActive?: boolean;
}

/* =======================
   Mongoose Document Type
======================= */

export interface OrganizationDocument extends OrganizationAttrs, Document {
  createdAt: Date;
  updatedAt: Date;
}
