import crypto from "crypto";
import nodemailer from "nodemailer";
import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { UserModel } from "@/models/User";
import { OtpModel } from "./otp-model";

const otpRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

function getTransporter() {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (!emailUser || !emailPass) {
    throw new Error("EMAIL_USER and EMAIL_PASS must be configured.");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
} 

export async function POST(request: NextRequest) {
  try {
    const parsed = otpRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await UserModel.findOne({
      email: parsed.data.email,
      role: "candidate",
    }).select("_id");

    if (!user) {
      return Response.json(
        { success: false, message: "No JobNest account exists for this email." },
        { status: 404 },
      );
    }

    const otp = crypto.randomInt(100000, 1000000).toString().padStart(6, "0");
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    await OtpModel.findOneAndUpdate(
      { email: parsed.data.email },
      {
        email: parsed.data.email,
        otpHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const transporter = getTransporter();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: parsed.data.email,
      subject: "Your OTP Verification Code",
      text: `Your OTP is ${otp}. It expires after one use.`,
    });

    return Response.json({
      success: true,
      message: "OTP sent successfully.",
    });
  } catch (error) {
    console.error("OTP ERROR:", error);

    return Response.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Failed to send OTP",
      },
      { status: 500 }
    );
  }
}