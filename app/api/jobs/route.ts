import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { CompanyModel } from "@/models/company";
import { JobModel } from "@/models/Job";
import { RecruiterModel } from "@/models/recruiter";
import { UserModel } from "@/models/User";
import mongoose from "mongoose";
const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

const jobFieldsSchema = z.object({
  title: z.string().trim().min(1),
  location: z.string().trim().min(1),
  type: z.enum(["Full Time", "Contract", "Internship", "Part Time"]),
  salary: z.string().trim().min(1),
  experience: z.string().trim().min(1),
  description: z.string().trim().min(1),
  skills: z.array(z.string().trim().min(1)),
  status: z.enum(["active", "paused", "closed"]),
  expiresAt: z.coerce.date().optional(),
});

// `id` is required for edit requests only.
const jobRequestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("new"),
    recruiterId: objectIdSchema,
    job: jobFieldsSchema,
  }),
  z.object({
    kind: z.literal("edit"),
    recruiterId: objectIdSchema,
    id: objectIdSchema,
    job: jobFieldsSchema,
  }),
]);

const recruiterIdSchema = objectIdSchema;

const deleteJobSchema = z.object({
  jobId: objectIdSchema,
  recruiterEmail: z.string().trim().toLowerCase().email(),
});
console.log("")
export async function GET(request: NextRequest) {
  try {
    // console.log(request)
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get("id");
    const postedBy = searchParams.get("postedBy");
    const email = searchParams.get("email")?.trim().toLowerCase();

   console.log("id"+id)
   console.log("email"+email)
   console.log("postedBy"+postedBy)
    await connectToDatabase();
    let user1:{_id:mongoose.Types.ObjectId}
    // Fetch one job for the edit page.
    if (id) {
      console.log("id....")
      if (!Types.ObjectId.isValid(id)) {
        return NextResponse.json({ message: "Invalid job ID." }, { status: 400 });
      }

      const job = await JobModel.findById(id)
        .populate("company", "name logo")
        .lean();

      if (!job) {
        return NextResponse.json({ message: "Job not found." }, { status: 404 });
      }

      return NextResponse.json({ job });
    }
    // let user1:string|undefined
    // If email is provided, verify that the candidate account exists.
    if (email) {
      console.log("email.......")
      user1 = await UserModel.findOne({ email, role: "candidate" }).select("_id");
      console.log("user1"+user1)
      console.log(user1._id)
      if (!user1) {
        return NextResponse.json(
          { message: "Candidate account not found." },
          { status: 404 },
        );
      }
      console.log("A")
    }

    let jobs;
   
    if (postedBy) {
      console.log("pBy.....")
      const parsedId = recruiterIdSchema.safeParse(postedBy);
      console.log("P", parsedId);
      if (!parsedId.success) {
        return NextResponse.json(
          {
            message:
              parsedId.error.issues[0]?.message ??
              "A valid recruiter ID is required.",
          },
          { status: 400 },
        );
      }
       console.log("AB")
      jobs = await JobModel.find({ postedBy: parsedId.data })
        .populate("company", "name logo")
        .sort({ createdAt: -1 })
        .lean();
        return NextResponse.json({jobs});
    } else {
      console.log("112")
      console.log("else......")
      jobs = await JobModel.find({
        $or: [
          { expiresAt: { $gte: new Date() } },
          { expiresAt: { $exists: false } },
        ],
      })
        .populate("company", "name logo")
        .sort({ createdAt: -1 })
        .lean();
    }
    if(!email&&!id&&!postedBy){
      const jobsUpdated = jobs.map((job) => {
        return {
    ...job,
    display: false,
  };
      })
      return NextResponse.json({ jobs: jobsUpdated,hasEmail:false });
    }
    user1 = await UserModel.findOne({ email, role: "candidate" }).select("_id");
    console.log("jobs",jobs[0])
    console.log(user1)
    console.log("Current User ID:", user1._id.toString());
console.log("Applied By:", jobs[0]?.appliedBy);
    // let requiredId=parsedId?parsedId:
const jobsUpdated = jobs.map((job) => {
  // console.log("Applied By:", job.appliedBy);
// console.log("Current User ID:", user1._id.toString());

const isApplied = (job.appliedBy ?? []).some((application:any) => {
  const appliedUserId =
    application.user?._id?.toString() ??
    application.user?.toString();

  console.log("Applied User ID:", appliedUserId);

  return appliedUserId === user1._id.toString();
});

console.log("Is Applied:", isApplied);

  return {
    ...job,
    display: isApplied,
  };
});
console.log(jobsUpdated[3])
console.log("144")
return NextResponse.json({ jobs: jobsUpdated ,hasEmail:true});
  } catch (error) {
    console.error("JOB FETCH ERROR:", error);
    return NextResponse.json({ message: "Failed to load jobs." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const id = searchParams.get("id");
    const userId = searchParams.get("userId");

    if (
      !id ||
      !userId ||
      !Types.ObjectId.isValid(id) ||
      !Types.ObjectId.isValid(userId)
    ) {
      return NextResponse.json(
        { message: "Invalid job ID or user ID" },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("status" in body) ||
      (body.status !== "Shortlisted" &&
        body.status !== "Not Shortlisted")
    ) {
      return NextResponse.json(
        { message: "Invalid application status" },
        { status: 400 }
      );
    }

    const status = body.status;
    const now = new Date();

    await connectToDatabase();

    // REQUIRED BEFORE PRODUCTION:
    // Resolve recruiterId from an authenticated server session
    // and verify this recruiter owns the job.
    //
    // Example ownership filter once recruiterId is verified:
    // postedBy: recruiterId
    console.log("hi")
    const updatedJob = await JobModel.findOneAndUpdate(
      {
        _id: new Types.ObjectId(id),
        "appliedBy.user": new Types.ObjectId(userId),
      },
      {
        $set: {
          "appliedBy.$.status": status,
          "appliedBy.$.updatedAt": now,
        },
        $push: {
          "appliedBy.$.history": {
            status,
            changedAt: now,
            // changedBy: recruiterId
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );
    console.log("hi")
    if (!updatedJob) {
      return NextResponse.json(
        { message: "Job or application not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Candidate ${status} successfully`,
      status,
    });
  } catch (error) {
    console.error("APPLICATION STATUS ERROR:", error);

    return NextResponse.json(
      { message: "Unable to update application status" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    // Read the request body once, then validate it.
    const body: unknown = await request.json();
    const parsed = jobRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: parsed.error.issues[0]?.message ?? "Invalid job details.",
          errors: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const recruiter = await RecruiterModel.findById(parsed.data.recruiterId)
      .select("_id company");

    if (!recruiter) {
      return NextResponse.json({ message: "Recruiter not found." }, { status: 404 });
    }

    if (parsed.data.kind === "new") {
      const company = recruiter.company
        ? await CompanyModel.findById(recruiter.company).select("_id")
        : null;

      if (!company) {
        return NextResponse.json(
          { message: "Recruiter company not found." },
          { status: 404 },
        );
      }

      const job = await JobModel.create({
        ...parsed.data.job,
        postedBy: recruiter._id,
        company: company._id,
      });

      return NextResponse.json(
        { message: "Job created successfully.", job },
        { status: 201 },
      );
    }

    // Edit only a job owned by this recruiter.
    const updatedJob = await JobModel.findOneAndUpdate(
      {
        _id: parsed.data.id,
        postedBy: recruiter._id,
      },
      {
        $set: parsed.data.job,
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("company", "name logo");

    if (!updatedJob) {
      return NextResponse.json(
        { message: "Job not found or you do not own this job." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Job updated successfully.", job: updatedJob },
      { status: 200 },
    );
  } catch (error) {
    console.error("JOB CREATE/UPDATE ERROR:", error);
    return NextResponse.json(
      { message: "Failed to create or update job." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = deleteJobSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: parsed.error.issues[0]?.message ?? "Invalid delete request.",
          errors: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const recruiter = await RecruiterModel.findOne({
      email: parsed.data.recruiterEmail,
    }).select("_id");

    if (!recruiter) {
      return NextResponse.json({ message: "Recruiter not found." }, { status: 404 });
    }

    const deletion = await JobModel.deleteOne({
      _id: parsed.data.jobId,
      postedBy: recruiter._id,
    });

    if (deletion.deletedCount !== 1) {
      return NextResponse.json(
        { message: "Job not found or you do not own this job." },
        { status: 404 },
      );
    }

    return NextResponse.json({ message: "Job deleted successfully." });
  } catch (error) {
    console.error("JOB DELETE ERROR:", error);
    return NextResponse.json({ message: "Unable to delete job." }, { status: 500 });
  }
}
