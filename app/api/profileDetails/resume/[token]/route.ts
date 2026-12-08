import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import ProfileDetails from "@/models/ProfileDetails";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    const { token } = await params;
    if (!/^[a-f0-9]{64}$/.test(token)) {
      return NextResponse.json({ message: "Resume not found." }, { status: 404 });
    }

    await connectToDatabase();
    const profile = await ProfileDetails.findOne({ resumeAccessToken: token })
      .select("+resumeData +resumeContentType resumeFileName")
      .exec();
    if (!profile?.resumeData) {
      return NextResponse.json({ message: "Resume not found." }, { status: 404 });
    }

    const safeFileName = profile.resumeFileName.replace(/[\r\n]/g, "_");
    const fallbackFileName = safeFileName
      .replace(/[^\x20-\x7e]/g, "_")
      .replace(/["\\]/g, "_");
    return new NextResponse(profile.resumeData, {
      headers: {
        "Content-Type": profile.resumeContentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${fallbackFileName}"; filename*=UTF-8''${encodeURIComponent(safeFileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("RESUME DOWNLOAD ERROR:", error);
    return NextResponse.json(
      { message: "Unable to download your resume." },
      { status: 500 },
    );
  }
}
