import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import { JobModel } from "@/models/Job";
import { UserModel } from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid job ID" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Ensure User model is registered for populate
    void UserModel;

    const job = await JobModel.findById(id)
      .populate("appliedBy.user", "name email")
      .lean();

    if (!job) {
      return NextResponse.json(
        { message: "Job not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { job },
      { status: 200 }
    );
  } catch (error) {
    console.error("JOB FETCH ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch job" },
      { status: 500 }
    );
  }
}