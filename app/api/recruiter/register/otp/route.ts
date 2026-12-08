import crypto from "crypto";
import nodemailer from "nodemailer";
import { NextRequest } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { RecruiterModel } from "@/models/recruiter";

function getTransporter() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) throw new Error("EMAIL_USER and EMAIL_PASS must be configured.");
  return nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim();
    const emailRegex = /^[a-z0-9](?:[a-z0-9.]{0,48}[a-z0-9])?@[a-z]{1,25}\.[a-z]{1,15}$/;


    if (!email || !emailRegex.test(email)) {
      return Response.json({ success: false, message: "A valid recruiter email is required." }, { status: 400 });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    await RecruiterModel.findOneAndUpdate(
      { email },
      {
        email,
        otpHash: crypto.createHash("sha256").update(otp).digest("hex"),
        otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        otpVerifiedAt: null,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    await getTransporter().sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Your JobNest recruiter verification code",
      text: `Your recruiter verification OTP is ${otp}. It expires in 10 minutes.`,
    });

    return Response.json({ success: true, message: "OTP sent successfully." });
  } catch (error) {
    console.error("RECRUITER OTP ERROR:", error);
    return Response.json(
      { success: false, message: error instanceof Error ? error.message : "Unable to send OTP." },
      { status: 500 },
    );
  }
}
