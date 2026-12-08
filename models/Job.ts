
import { Schema, model, models } from "mongoose";

// Application status values
export const APPLICATION_STATUSES = [
  "Application Sent",
  "Application Viewed",
  "Shortlisted",
  "Interview Scheduled",
  "Offer Made",
  "Not Shortlisted",
] as const;

// History of application status changes
const ApplicationHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },

    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
    },
  },
  { _id: false }
);

// Each candidate's application
const AppliedBySchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: [...APPLICATION_STATUSES, ""],
      default: "Application Sent",
    },

    display: {
      type: Boolean,
      default: true,
    },

    appliedAt: {
      type: Date,
      default: Date.now,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },

    history: {
      type: [ApplicationHistorySchema],
      default: [],
    },
  },
  { _id: false }
);

// Main Job Schema
const JobSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        "Full Time",
        "Contract",
        "Internship",
        "Part Time",
      ],
      required: true,
    },

    salary: {
      type: String,
      required: true,
    },

    experience: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    skills: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["active", "paused", "closed"],
      default: "active",
    },

    expiresAt: {
      type: Date,
      index: true,
    },

    postedBy: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
    },

    company: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    appliedBy: {
      type: [AppliedBySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const JobModel =
  models.Job || model("Job", JobSchema);
