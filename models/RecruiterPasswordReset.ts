import { model, models, Schema } from "mongoose";

const RecruiterPasswordResetSchema = new Schema(
  {
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
      index: true,
    },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  { timestamps: true },
);

export const RecruiterPasswordResetModel =
  models.RecruiterPasswordReset ||
  model("RecruiterPasswordReset", RecruiterPasswordResetSchema);
