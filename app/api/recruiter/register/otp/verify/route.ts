import crypto from "crypto";
import { NextRequest } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { RecruiterModel } from "@/models/recruiter";

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = (await request.json()) as { email?: string; otp?: string };
    const email = body.email?.trim().toLowerCase();
    const otp = body.otp?.trim();

    if (!email || !/^\S+@\S+\.\S+$/.test(email) || !/^\d{6}$/.test(otp ?? "")) {
      return Response.json({ success: false, message: "Email and a 6-digit OTP are required." }, { status: 400 });
    }

    const recruiter = await RecruiterModel.findOne({ email });
    if (!recruiter?.otpHash || !recruiter.otpExpiresAt) {
      return Response.json({ success: false, message: "No OTP request found for this email." }, { status: 404 });
    }
    if (recruiter.otpExpiresAt.getTime() < Date.now()) {
      return Response.json({ success: false, message: "This OTP has expired. Please request a new one." }, { status: 401 });
    }

    const otpHash = crypto.createHash("sha256").update(otp ?? "").digest("hex");
    if (recruiter.otpHash !== otpHash) {
      return Response.json({ success: false, message: "Incorrect OTP. Please try again." }, { status: 401 });
    }

    recruiter.otpVerifiedAt = new Date();
    recruiter.otpHash = undefined;
    recruiter.otpExpiresAt = undefined;
    await recruiter.save();

    return Response.json({ success: true, message: "Recruiter email verified.", email });
  } catch (error) {
    console.error("RECRUITER OTP VERIFY ERROR:", error);
    return Response.json({ success: false, message: "Unable to verify OTP." }, { status: 500 });
  }
}
