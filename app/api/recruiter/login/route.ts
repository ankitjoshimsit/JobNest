import crypto from "crypto";
import nodemailer from "nodemailer";
import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { CompanyModel } from "@/models/company";
import { RecruiterModel } from "@/models/recruiter";

const otpRequestSchema = z.object({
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

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const email = request.nextUrl.searchParams.get("email");
    console.log("Received email:", email);
    if (!email) {
      return Response.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const recruiter = await RecruiterModel.findOne(
      { email: email.trim().toLowerCase() },
      { _id: 1, company: 1 ,fullName: 1,appliedBy: 1}
    );
    console.log("Found recruiter:", recruiter);
    if (!recruiter) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    const company = recruiter.company
      ? await CompanyModel.findById(recruiter.company).select("_id name ")
      : null;

    if (!company) {
      return Response.json(
        { message: "Recruiter company not found" },
        { status: 404 }
      );
    }
    console.log("62")
    return Response.json({
     recruiter,
      company: company.name,
      
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const parsed = otpRequestSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json(
        { success: false, message: "Enter a valid recruiter email." },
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
      return Response.json(
        { success: false, message: "No registered recruiter account exists for this email." },
        { status: 404 },
      );
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    await RecruiterModel.updateOne(
      { _id: recruiter._id },
      {
        $set: {
          otpHash,
          otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      },
    );

    await getTransporter().sendMail({
      from: process.env.EMAIL_USER,
      to: parsed.data.email,
      subject: "Your JobNest recruiter login code",
      text: `Your recruiter login OTP is ${otp}. It expires in 10 minutes.`,
    });

    return Response.json({ success: true, message: "Login OTP sent successfully." });
  } catch (error) {
    console.error("RECRUITER LOGIN OTP ERROR:", error);
    return Response.json(
      { success: false, message: "Unable to send login OTP. Please try again." },
      { status: 500 },
    );
  }
}
