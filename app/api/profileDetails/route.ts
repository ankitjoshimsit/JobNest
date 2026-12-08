
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import ProfileDetails from "@/models/ProfileDetails";
import { UserModel } from "@/models/User";

// -------------------------
// VALIDATION SCHEMAS
// -------------------------

const educationSchema = z.object({
  qualification: z.string().trim().max(100).default(""),
  institution: z.string().trim().max(200).default(""),
  course: z.string().trim().max(150).default(""),
  specialization: z.string().trim().max(150).default(""),
  startYear: z.string().trim().max(4).default(""),
  endYear: z.string().trim().max(4).default(""),
});

const employmentSchema = z.object({
  companyName: z.string().trim().max(150).default(""),
  designation: z.string().trim().max(150).default(""),
  employmentType: z.string().trim().max(100).default(""),
  startDate: z.string().trim().max(30).default(""),
  endDate: z.string().trim().max(30).default(""),
  currentlyWorking: z.boolean().default(false),
  description: z.string().trim().max(3000).default(""),
});

const projectSchema = z.object({
  title: z.string().trim().max(150).default(""),
  description: z.string().trim().max(3000).default(""),
  technologies: z.array(z.string().trim().min(1).max(100))
    .max(50)
    .default([]),
  projectUrl: z.union([
    z.literal(""),
    z.url().refine(
      (value) => ["http:", "https:"].includes(new URL(value).protocol),
      "Only HTTP or HTTPS URLs are allowed."
    ),
  ]).default(""),
  startDate: z.string().trim().max(30).default(""),
  endDate: z.string().trim().max(30).default(""),
});

const personalDetailsSchema = z.object({
  dateOfBirth: z.string().trim().max(30).default(""),
  gender: z.string().trim().max(50).default(""),
  city: z.string().trim().max(100).default(""),
  state: z.string().trim().max(100).default(""),
  country: z.string().trim().max(100).default("India"),
  languages: z.array(z.string().trim().min(1).max(100))
    .max(30)
    .default([]),
  linkedinUrl: z.union([
    z.literal(""),
    z.url().refine(
      (value) => ["http:", "https:"].includes(new URL(value).protocol)
    ),
  ]).default(""),
  githubUrl: z.union([
    z.literal(""),
    z.url().refine(
      (value) => ["http:", "https:"].includes(new URL(value).protocol)
    ),
  ]).default(""),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),

  workStatus: z.enum([
    "Fresher",
    "Working",
    "Not Working",
  ]),

  currentLocation: z.string().trim().min(1).max(100),

  mobileNumber: z.string().regex(/^[6-9]\d{9}$/),

  email: z.email().trim().toLowerCase(),

  availabilityToJoin: z.enum([
    "Immediately",
    "15 Days",
    "30 Days",
    "60 Days",
    "90 Days",
  ]),

  // New professional profile sections
  resumeHeadline: z.string().trim().max(250).default(""),

  keySkills: z.array(
    z.string().trim().min(1).max(100)
  ).max(100).default([]),

  education: z.array(educationSchema).max(20).default([]),

  employment: z.array(employmentSchema).max(30).default([]),

  projects: z.array(projectSchema).max(50).default([]),

  personalDetails: personalDetailsSchema.default({
    dateOfBirth: "",
    gender: "",
    city: "",
    state: "",
    country: "India",
    languages: [],
    linkedinUrl: "",
    githubUrl: "",
  }),
});

// -------------------------
// RESPONSE HELPER
// -------------------------

type ProfileInput = z.infer<typeof profileSchema>;

type StoredProfile = Partial<ProfileInput> & {
  resumeUrl?: string;
  resumeFileName?: string;
  resumeUploadedAt?: Date;
};

function profileResponse(
  user: { name: string; email: string },
  details?: StoredProfile | null
) {
  return {
    name: details?.name ?? user.name,
    workStatus: details?.workStatus ?? "Fresher",
    currentLocation: details?.currentLocation ?? "",
    mobileNumber: details?.mobileNumber ?? "",
    email: details?.email ?? user.email,
    availabilityToJoin:
      details?.availabilityToJoin ?? "Immediately",

    // Resume metadata (not binary data)
    resumeUrl: details?.resumeUrl ?? "",
    resumeFileName: details?.resumeFileName ?? "",
    resumeUploadedAt: details?.resumeUploadedAt ?? null,

    resumeHeadline: details?.resumeHeadline ?? "",
    keySkills: details?.keySkills ?? [],
    education: details?.education ?? [],
    employment: details?.employment ?? [],
    projects: details?.projects ?? [],

    personalDetails: {
      dateOfBirth: details?.personalDetails?.dateOfBirth ?? "",
      gender: details?.personalDetails?.gender ?? "",
      city: details?.personalDetails?.city ?? "",
      state: details?.personalDetails?.state ?? "",
      country: details?.personalDetails?.country ?? "India",
      languages: details?.personalDetails?.languages ?? [],
      linkedinUrl: details?.personalDetails?.linkedinUrl ?? "",
      githubUrl: details?.personalDetails?.githubUrl ?? "",
    },
  };
}

// -------------------------
// GET PROFILE
// -------------------------

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams
      .get("email")
      ?.trim()
      .toLowerCase();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // SECURITY: Replace this email lookup with a verified
    // session user ID before deploying to production.
    const user = await UserModel.findOne({
      email,
      role: "candidate",
    })
      .select("_id name email")
      .lean();

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const details = await ProfileDetails.findOne({
      userId: user._id,
    })
      .select(
        [
          "name",
          "workStatus",
          "currentLocation",
          "mobileNumber",
          "email",
          "availabilityToJoin",
          "resumeUrl",
          "resumeFileName",
          "resumeUploadedAt",
          "resumeHeadline",
          "keySkills",
          "education",
          "employment",
          "projects",
          "personalDetails",
        ].join(" ")
      )
      .lean();

    return NextResponse.json(
      {
        user: {
          name: user.name,
          email: user.email,
        },
        profileDetails: profileResponse(user, details),
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("PROFILE DETAILS LOAD ERROR:", error);

    return NextResponse.json(
      { message: "Unable to load profile details." },
      { status: 500 }
    );
  }
}

// -------------------------
// POST / SAVE PROFILE
// -------------------------

export async function POST(request: NextRequest) {
  try {
    const currentEmail = request.nextUrl.searchParams
      .get("email")
      ?.trim()
      .toLowerCase();

    if (!currentEmail) {
      return NextResponse.json(
        { message: "Email is required." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Please provide valid profile details.",
          errors: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // SECURITY: Must be replaced with authenticated
    // session identity and candidate authorization.
    const user = await UserModel.findOne({
      email: currentEmail,
      role: "candidate",
    }).select("_id name email");

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const data = parsed.data;

    // Preserve your existing email uniqueness check.
    const existingEmail = await UserModel.findOne({
      email: data.email,
      _id: { $ne: user._id },
    }).select("_id");

    if (existingEmail) {
      return NextResponse.json(
        {
          message: "An account already uses that email address.",
        },
        { status: 409 }
      );
    }

    // For production, verify ownership and email changes.
    // Updating User and ProfileDetails separately is not
    // atomic; use a transaction for coordinated updates.
    const updatedUser = await UserModel.findOneAndUpdate(
      { _id: user._id },
      {
        $set: {
          name: data.name,
          email: data.email,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("_id name email");

    if (!updatedUser) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const updatedDetails = await ProfileDetails.findOneAndUpdate(
      {
        userId: updatedUser._id,
      },
      {
        $set: {
          // Basic details
          name: data.name,
          workStatus: data.workStatus,
          currentLocation: data.currentLocation,
          mobileNumber: data.mobileNumber,
          email: data.email,
          availabilityToJoin: data.availabilityToJoin,

          // New sections
          resumeHeadline: data.resumeHeadline,
          keySkills: data.keySkills,
          education: data.education,
          employment: data.employment,
          projects: data.projects,
          personalDetails: data.personalDetails,
        },

        $setOnInsert: {
          userId: updatedUser._id,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).select(
      [
        "name",
        "workStatus",
        "currentLocation",
        "mobileNumber",
        "email",
        "availabilityToJoin",
        "resumeUrl",
        "resumeFileName",
        "resumeUploadedAt",
        "resumeHeadline",
        "keySkills",
        "education",
        "employment",
        "projects",
        "personalDetails",
      ].join(" ")
    );

    return NextResponse.json(
      {
        message: "Profile saved successfully.",
        profileDetails: profileResponse(
          updatedUser,
          updatedDetails
        ),
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("PROFILE DETAILS SAVE ERROR:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "Duplicate account or profile." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to save profile details." },
      { status: 500 }
    );
  }
}
