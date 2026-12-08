
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import { JobModel } from "@/models/Job";

export async function PATCH(request: NextRequest) {
  try {
    const { jobId, userId } = await request.json();

    if (
      !Types.ObjectId.isValid(jobId) ||
      !Types.ObjectId.isValid(userId)
    ) {
      return NextResponse.json(
        { message: "Invalid jobId or userId" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const job = await JobModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(jobId),
        "appliedBy.user": new Types.ObjectId(userId),
      },
      {
        $set: {
          "appliedBy.$.status": "Application Viewed",
        },
      },
      { new: true }
    );

    if (!job) {
      return NextResponse.json(
        { message: "Job or application not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Application viewed successfully",
    });
  } catch (error) {
    console.error("UPDATE APPLICATION ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
