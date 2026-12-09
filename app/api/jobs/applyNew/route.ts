import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { JobModel } from "@/models/Job";
import { UserModel } from "@/models/User";

const applicationSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  jobId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid job ID."),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = applicationSchema.safeParse({
      email: request.nextUrl.searchParams.get("email"),
      jobId: request.nextUrl.searchParams.get("jobId"),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Email and job ID are required." },
        { status: 400 },
      );
    }

    await connectToDatabase();

const user = await UserModel.findOne({
  email: parsed.data.email,
  role: "candidate",
}).select("_id");

console.log("Found user:", user);
if (!user) {
  return NextResponse.json(
    { success: false, message: "User not found" },
    { status: 404 }
  );
}

const jobId = new Types.ObjectId(parsed.data.jobId);
const job = await JobModel.findById(jobId);
console.log("Found job:", job);

if (!job) {
  return NextResponse.json(
    { success: false, message: "Job not found" },
    { status: 404 }
  );
}

const existingApplication = job.appliedBy.find(
  (application:any) =>
    application.user.toString() === user._id.toString()
);

console.log("Existing application:", existingApplication);

let isApplied: boolean;
let a;
if (existingApplication) {
  // Remove the existing application
  a=await JobModel.findByIdAndUpdate(jobId, {
    $pull: {
      appliedBy: { user: user._id },
    },
  });

  isApplied = false;
} else {
  // Add a new application
  a=await JobModel.findByIdAndUpdate( {
    _id: jobId,
    "appliedBy.9": { $exists: false },
   
  }, {
    $push: {
      appliedBy: {
        user: user._id,
        status: "Application Sent",
        hasApplied: true,
      },
    },
  });

  isApplied = true;
}
console.log(a)
// return NextResponse.json({
//   message: isApplied
//     ? "Application submitted successfully."
//     : "Application withdrawn successfully.",
//   isApplied,
// });

return NextResponse.json(
  {
    success: true,
    isApplied,
    message: isApplied
      ? "Application submitted"
      : "Application withdrawn",
  },
  { status: 200 }
);
  } catch (error) {
    console.error("JOB APPLICATION ERROR:", error);
    return NextResponse.json(
      { error: "Failed to apply for job." },
      { status: 500 },
    );
  }
}