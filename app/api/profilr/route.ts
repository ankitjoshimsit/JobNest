import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
// import { ProfileDetails } from "@/models/ProfileDetails";
import ProfileDetails from "@/models/ProfileDetails";

export async function GET(request: NextRequest) {
  try {
    const email = request.nextUrl.searchParams.get("email");
    console.log(email)
    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const user = await ProfileDetails.findOne({
      email: email.trim().toLowerCase(),
    }).lean();
    console.log(user)

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("SEARCH USER ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}