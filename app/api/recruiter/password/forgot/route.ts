import crypto from "crypto";
import nodemailer from "nodemailer";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { RecruiterPasswordResetModel } from "@/models/RecruiterPasswordReset";
import { RecruiterModel } from "@/models/recruiter";

const requestSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

function getTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) {
    throw new Error("EMAIL_USER and EMAIL_PASS must be configured.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

export async function POST(request: NextRequest) {
  try {
    const parsed = requestSchema.safeParse(await request.json());
    console.log("Parsed request:", parsed);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Enter a valid recruiter email." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const recruiter = await RecruiterModel.findOne({
      email: parsed.data.email,
      passwordHash: { $exists: true, $ne: "" },
      otpVerifiedAt: { $exists: true, $ne: null },
    }).select("_id email");
    console.log("Found recruiter:", recruiter);
    const genericResponse = NextResponse.json({
      success: true,
      message: "If an eligible recruiter account exists, a password reset link has been sent.",
    });

    if (!recruiter) {
      return genericResponse;
    }
    console.log("Hello")
    const appUrl = process.env.APP_URL ?? (
      process.env.NODE_ENV === "production" ? null : request.nextUrl.origin
    );
    if (!appUrl) {
      throw new Error("APP_URL must be configured in production.");
    }
    const resetUrl = new URL("/recruiter/reset-password", appUrl);

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await RecruiterPasswordResetModel.deleteMany({ recruiterId: recruiter._id });
    await RecruiterPasswordResetModel.create({
      recruiterId: recruiter._id,
      tokenHash,
      expiresAt,
    });

    resetUrl.searchParams.set("token", token);
    resetUrl.searchParams.set("email", recruiter.email);
    console.log("Reset URL:", process.env.EMAIL_USER)
    console.log(recruiter.email)
    await getTransporter().sendMail({
      from: process.env.EMAIL_USER,
      to: recruiter.email,
      subject: "Reset your JobNest recruiter password",
      text: `Use this link to reset your password. This link expires in 30 minutes and can only be used once:\n\n${resetUrl.toString()}`,
      html: `<p>Use the link below to reset your password. It expires in 30 minutes and can only be used once.</p><p><a href="${resetUrl.toString()}">Reset recruiter password</a></p>`,
    });
    console.log("84")
    return genericResponse;
  } catch (error) {
    console.error("RECRUITER PASSWORD RESET REQUEST ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Unable to send a password reset link. Please try again." },
      { status: 500 },
    );
  }
}
