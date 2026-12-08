import mongoose, { Schema } from "mongoose";

const OtpSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

export const OtpModel =
  mongoose.models.Otp || mongoose.model("Otp", OtpSchema);
