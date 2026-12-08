import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { RecruiterPasswordResetModel } from "@/models/RecruiterPasswordReset";
import { RecruiterModel } from "@/models/recruiter";

const resetSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    token: z.string().regex(/^[a-f\d]{64}$/i),
    newPass: z.string().min(8).max(72),
    confNewPass: z.string().min(8).max(72),
  })
  .refine((values) => values.newPass === values.confNewPass, {
    path: ["confNewPass"],
    message: "Passwords do not match.",
  });

export async function POST(request: NextRequest) {
  try {
    const parsed = resetSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsed.error.issues[0]?.message ?? "Invalid password reset details.",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const recruiter = await RecruiterModel.findOne({
      email: parsed.data.email,
      passwordHash: { $exists: true, $ne: "" },
      otpVerifiedAt: { $exists: true, $ne: null },
    }).select("_id");
    if (!recruiter) {
      return NextResponse.json(
        { success: false, message: "This password reset link is invalid or expired." },
        { status: 400 },
      );
    }

    const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");
    const resetToken = await RecruiterPasswordResetModel.findOneAndDelete({
      recruiterId: recruiter._id,
      tokenHash,
      expiresAt: { $gt: new Date() },
    });
    if (!resetToken) {
      return NextResponse.json(
        { success: false, message: "This password reset link is invalid or expired." },
        { status: 400 },
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPass, 12);
    const update = await RecruiterModel.updateOne(
      { _id: recruiter._id },
      { $set: { passwordHash } },
    );
    if (update.matchedCount !== 1) {
      throw new Error("Recruiter account was not found while saving the new password.");
    }

    await RecruiterPasswordResetModel.deleteMany({ recruiterId: recruiter._id });

    return NextResponse.json({
      success: true,
      message: "Password reset successfully. You can now sign in with your new password.",
    });
  } catch (error) {
    console.error("RECRUITER PASSWORD RESET ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Unable to reset your password. Please try again." },
      { status: 500 },
    );
  }
}
