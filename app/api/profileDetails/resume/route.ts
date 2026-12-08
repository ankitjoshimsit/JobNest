import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import ProfileDetails from "@/models/ProfileDetails";
import { UserModel } from "@/models/User";

const maxFileSize = 2 * 1024 * 1024;
const contentTypes: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".rtf": "application/rtf",
};

async function findCandidate(email: string | null) {
  const normalizedEmail = email?.trim().toLowerCase();
  if (!normalizedEmail) return null;

  await connectToDatabase();
  return UserModel.findOne({ email: normalizedEmail, role: "candidate" })
    .select("_id name email");
}

export async function GET(request: NextRequest) {
  try {
    const user = await findCandidate(request.nextUrl.searchParams.get("email"));
    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 },
      );
    }

    const details = await ProfileDetails.findOne({ userId: user._id })
      .select("resumeUrl resumeFileName resumeUploadedAt")
      .lean();

    return NextResponse.json({
      resumeUrl: details?.resumeUrl ?? "",
      resumeFileName: details?.resumeFileName ?? "",
      resumeUploadedAt: details?.resumeUploadedAt ?? null,
    }, {
      
      headers: { "Cache-Control": "private, no-store" },
    });
 
  } catch (error) {
    console.error("RESUME LOAD ERROR:", error);
    return NextResponse.json(
      { message: "Unable to load your resume." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const email = formData.get("email");
    const file = formData.get("file");

    if (typeof email !== "string" || !(file instanceof File)) {
      return NextResponse.json(
        { message: "A user email and resume file are required." },
        { status: 400 },
      );
    }

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const contentType = contentTypes[extension];
    if (!contentType) {
      return NextResponse.json(
        { message: "Upload a PDF, DOC, DOCX, or RTF resume." },
        { status: 400 },
      );
    }
    if (file.size === 0 || file.size > maxFileSize) {
      return NextResponse.json(
        { message: "Your resume must be greater than 0 bytes and 2 MB or smaller." },
        { status: 400 },
      );
    }

    const user = await findCandidate(email);
    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    const token = randomBytes(32).toString("hex");
    const resumeFileName = file.name.replace(/[\\/]/g, "_").slice(0, 255);
    const resumeUploadedAt = new Date();
    const resumeUrl = `/api/profileDetails/resume/${token}`;
    const resumeData = Buffer.from(await file.arrayBuffer());

    await ProfileDetails.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          resumeUrl,
          resumeFileName,
          resumeContentType: contentType,
          resumeData,
          resumeAccessToken: token,
          resumeUploadedAt,
        },
        $setOnInsert: {
          userId: user._id,
          name: user.name,
          workStatus: "Fresher",
          currentLocation: "",
          mobileNumber: "",
          email: user.email,
          availabilityToJoin: "Immediately",
        },
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );

    return NextResponse.json({
      message: "Resume uploaded successfully.",
      resumeUrl,
      resumeFileName,
      resumeUploadedAt,
    });
  } catch (error) {
    console.error("RESUME UPLOAD ERROR:", error);
    return NextResponse.json(
      { message: "Unable to upload your resume." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await findCandidate(request.nextUrl.searchParams.get("email"));
    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    await ProfileDetails.updateOne(
      { userId: user._id },
      {
        $set: {
          resumeUrl: "",
          resumeFileName: "",
          resumeContentType: "",
          resumeUploadedAt: null,
        },
        $unset: {
          resumeData: 1,
          resumeAccessToken: 1,
        },
      },
    );

    return NextResponse.json({ message: "Resume deleted successfully." });
  } catch (error) {
    console.error("RESUME DELETE ERROR:", error);
    return NextResponse.json(
      { message: "Unable to delete your resume." },
      { status: 500 },
    );
  }
}
