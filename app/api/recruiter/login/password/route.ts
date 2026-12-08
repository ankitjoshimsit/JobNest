import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { RecruiterModel } from "@/models/recruiter";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(72),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Enter a valid recruiter email and password." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const recruiter = await RecruiterModel.findOne({
      email: parsed.data.email,
      passwordHash: { $exists: true, $ne: "" },
      otpVerifiedAt: { $exists: true, $ne: null },
    }).select("_id passwordHash");

    if (
      !recruiter ||
      !recruiter.passwordHash ||
      !(await bcrypt.compare(parsed.data.password, recruiter.passwordHash))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 },
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "Login successful.",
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
    console.error("RECRUITER PASSWORD LOGIN ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Unable to sign in. Please try again." },
      { status: 500 },
    );
  }
}
