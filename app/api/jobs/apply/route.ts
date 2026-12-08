import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { JobModel } from "@/models/Job";
import { RecruiterModel } from "@/models/recruiter";
import { UserModel } from "@/models/User";

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const email = searchParams.get("email");
    const jobId = searchParams.get("jobId");
    console.log("Received email:", email);
    console.log("Received jobId:", jobId);
    if (!email || !jobId) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const user = await UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).select("_id");
console.log("Found user:", user);
    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }
    console.log("Found user:", user);
    const job = await JobModel.findById(jobId);
    console.log("Found job:", job);
    if (!job) {
      return NextResponse.json(
        { error: "Job not found" },
        { status: 404 }
      );
    }
    console.log("job.postedBy:", job.postedBy);

     const recruiter = await RecruiterModel.exists({
      _id: job.postedBy,
    });

    if (!recruiter) {
      return NextResponse.json(
        { error: "Recruiter not found" },
        { status: 404 }
      );
    }
     console.log("RECRUITER:", recruiter);


const applicationExists = Boolean(
  await RecruiterModel.exists({
    _id: job.postedBy,
    appliedBy: {
      $elemMatch: {
        userId: user._id,
        jobId: job._id,
      },
    },
  })
);

if (applicationExists) {
     const result = await RecruiterModel.updateOne(
  { _id: job.postedBy },
  {
    $pull: {
      appliedBy: {
        userId: user._id,
        jobId: job._id,
      },
    },
  }
);
return NextResponse.json(
  { message: "Job application withdrawn successfully" },
  { status: 200 }
);
    }
const pushResult = await RecruiterModel.updateOne(
    { _id: job.postedBy },
    {
      $push: {
        appliedBy: { userId: user._id, jobId: job._id },
      }
    }
  );
  return NextResponse.json(
  { message: "Job application submitted successfully" },
  { status: 200 }
);
}
catch (error) {
    console.error("JOB APPLICATION ERROR:", error);

    return NextResponse.json(
      { message: "Failed to apply for job." },
      { status: 500 }
    );
  }
}