import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { CompanyModel } from "@/models/company";
import { RecruiterModel } from "@/models/recruiter";

const registrationSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  fullName: z.string().trim().min(2).max(100),
  password: z.string().min(8).max(72),
  companyName: z.string().trim().min(2).max(150),
  industry: z.string().trim().min(2).max(80),
  employeeCount: z.coerce.number().int().positive(),
  designation: z.string().trim().min(2).max(100),
  pinCode: z.string().trim().regex(/^\d{6}$/, "Company PIN code must be 6 digits."),
  address: z.string().trim().min(5).max(300),
});

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const parsed = registrationSchema.safeParse(await request.json());
    if (!parsed.success) {
      return Response.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid registration details." }, { status: 400 });
    }

    const recruiter = await RecruiterModel.findOne({ email: parsed.data.email });
    if (!recruiter?.otpVerifiedAt) {
      return Response.json({ success: false, message: "Verify your recruiter email before submitting registration." }, { status: 403 });
    }
    if (recruiter.passwordHash) {
      return Response.json({ success: false, message: "A recruiter account already exists for this email." }, { status: 409 });
    }

    console.log("Creating company...");

const company = await CompanyModel.create({
  name: parsed.data.companyName,
  industry: parsed.data.industry,
  employeeCount: parsed.data.employeeCount,
  pinCode: parsed.data.pinCode,
  address: parsed.data.address,
  recruiter: recruiter._id,
});

console.log("Company created:", company._id);

recruiter.fullName = parsed.data.fullName;
recruiter.passwordHash = await bcrypt.hash(parsed.data.password, 12);
recruiter.designation = parsed.data.designation;
recruiter.company = company._id;

console.log("Saving recruiter...");

await recruiter.save();

console.log("Recruiter saved:", recruiter._id);

    return Response.json({ success: true, message: "Recruiter registration completed." }, { status: 201 });
  } catch (error) {
  console.error("RECRUITER REGISTRATION ERROR:", error);

  return Response.json(
    {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to complete recruiter registration.",
    },
    { status: 500 }
  );
}
}
