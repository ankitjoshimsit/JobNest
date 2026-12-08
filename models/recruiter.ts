import { model, models, Schema } from "mongoose";

const RecruiterSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    fullName: {
      type: String,
      trim: true,
    },

    passwordHash: {
      type: String,
    },

    designation: {
      type: String,
      trim: true,
    },

    company: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      unique: true,
      sparse: true,
    },

    appliedBy: [
      {
        userId: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        jobId: {
          type: Schema.Types.ObjectId,
          ref: "Job",
          required: true,
        },
      },
    ],

    otpHash: {
      type: String,
    },

    otpExpiresAt: {
      type: Date,
    },

    otpVerifiedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const RecruiterModel =
  models.Recruiter || model("Recruiter", RecruiterSchema);