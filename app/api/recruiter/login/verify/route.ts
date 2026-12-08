import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { RecruiterModel } from "@/models/recruiter";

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

    const recruiter = await RecruiterModel.findOne({
      email: parsed.data.email,
      passwordHash: { $exists: true, $ne: "" },
      otpVerifiedAt: { $exists: true, $ne: null },
    }).select("_id email fullName designation otpHash otpExpiresAt");

    if (!recruiter) {
      return NextResponse.json(
        { success: false, message: "No registered recruiter account exists for this email." },
        { status: 404 },
      );
    }

    if (!recruiter.otpHash || !recruiter.otpExpiresAt) {
      return NextResponse.json(
        { success: false, message: "No login OTP was requested for this email." },
        { status: 404 },
      );
    }

    if (recruiter.otpExpiresAt.getTime() < Date.now()) {
      await RecruiterModel.updateOne(
        { _id: recruiter._id },
        { $unset: { otpHash: 1, otpExpiresAt: 1 } },
      );
      return NextResponse.json(
        { success: false, message: "This OTP has expired. Request a new one." },
        { status: 401 },
      );
    }

    const suppliedHash = crypto.createHash("sha256").update(parsed.data.otp).digest("hex");
    const expectedHash = Buffer.from(recruiter.otpHash, "hex");
    const actualHash = Buffer.from(suppliedHash, "hex");
    if (
      expectedHash.length !== actualHash.length ||
      !crypto.timingSafeEqual(expectedHash, actualHash)
    ) {
      return NextResponse.json(
        { success: false, message: "Incorrect OTP. Please try again." },
        { status: 401 },
      );
    }

    await RecruiterModel.updateOne(
      { _id: recruiter._id },
      { $unset: { otpHash: 1, otpExpiresAt: 1 } },
    );

    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
      recruiter: {
        id: recruiter.id,
        email: recruiter.email,
        fullName: recruiter.fullName,
        designation: recruiter.designation,
      },
    });
    response.cookies.set("recruiter-auth", "true", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (error) {
    console.error("RECRUITER LOGIN OTP VERIFY ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Unable to verify login OTP. Please try again." },
      { status: 500 },
    );
  }
}
