import { Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { JobModel } from "@/models/Job";
import { UserModel } from "@/models/User";
import { CompanyModel } from "@/models/company";

const querySchema = z.object({
  email: z.string().trim().toLowerCase().email(),
});

export async function GET(request: NextRequest) {
  try {
    const parsed = querySchema.safeParse({
      email: request.nextUrl.searchParams.get("email"),
    });
    console.log("parsed",parsed)
    if (!parsed.success) {
      return NextResponse.json(
        { message: "A valid user email is required." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await UserModel.findOne({
      email: parsed.data.email,
      role: "candidate",
    }).select("_id");
    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }
    console.log("id",user)
// const jobs = await JobModel.find({
//   "appliedBy.user": new Types.ObjectId(user._id.toString()),
// })
//   .populate("company", "name logo")
//   .sort({ createdAt: -1 })
//   .lean();

    // console.log("jobs",jobs)

    // return NextResponse.json({
    //   applications: jobs.map((job) => {
    //     const company =
    //       typeof job.company === "object" && job.company !== null
    //         ? job.company
    //         : null;
    //     return {
    //       id: String(job._id),
    //       title: job.title,
    //       location: job.location,
    //       companyName: company?.name ?? "Company",
    //       companyLogo: company?.logo ?? "",
    //     };
    //   }),
    // });

    

const userId = new Types.ObjectId(user._id.toString());

const jobs = await JobModel.find({
  "appliedBy.user": userId,
})
  .populate({
    path: "company",
    select: "name logo",
    model: CompanyModel,
  })
  .sort({ createdAt: -1 })
  .lean();

const matchedJobs = jobs.map((job) => {
  const matchedApplication = job.appliedBy.find(
    (application:any) =>
      application.user.toString() === userId.toString()
  );

  return {
    ...job,
    status: matchedApplication?.status ?? "Application Sent",
    display: matchedApplication?.display ?? false,
  };
});

console.log("Matched Jobs:", matchedJobs);

return NextResponse.json({
  jobs: matchedJobs,
});


  } catch (error) {
    console.error("DASHBOARD APPLICATIONS FETCH ERROR:", error);
    return NextResponse.json(
      { message: "Unable to load your applications." },
      { status: 500 },
    );
  }
}
