import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { UserModel } from "@/models/User";
import { OtpModel } from "../otp-model";

const verificationSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  otp: z.string().regex(/^\d{6}$/),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = verificationSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email and 6-digit OTP." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await UserModel.findOne({
      email: parsed.data.email,
      role: "candidate",
    }).select("_id name email role");
    if (!user) {
      return NextResponse.json(
        { success: false, message: "No JobNest account exists for this email." },
        { status: 404 },
      );
    }

    const record = await OtpModel.findOne({
      email: parsed.data.email,
    });

    if (!record) {
      return NextResponse.json(
        { success: false, message: "No OTP record found for this email." },
        { status: 401 },
      );
    }

    if (record.expiresAt.getTime() < Date.now()) {
      await OtpModel.deleteOne({ email: parsed.data.email });
      return NextResponse.json(
        { success: false, message: "This OTP has expired. Please request a new one." },
        { status: 401 },
      );
    }

    const otpHash = crypto.createHash("sha256").update(parsed.data.otp).digest("hex");
    const expectedHash = Buffer.from(record.otpHash, "hex");
    const actualHash = Buffer.from(otpHash, "hex");

    if (
      expectedHash.length !== actualHash.length ||
      !crypto.timingSafeEqual(expectedHash, actualHash)
    ) {
      return NextResponse.json(
        { success: false, message: "Incorrect OTP. Please try again." },
        { status: 401 },
      );
    }

    user.otpVerified = true;
    await user.save();
    await OtpModel.deleteOne({ email: parsed.data.email });

    return NextResponse.json({
      success: true,
      message: "Login successful.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong while verifying the OTP.",
      },
      { status: 500 },
    );
  }
}