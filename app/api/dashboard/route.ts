import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { UserModel } from "@/models/User";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    if(!searchParams)
     {   return NextResponse.json(
        { message: "Email is required" }
      );
    }
    const email = searchParams.get("email")?.trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const user = await UserModel.findOne({ email: email.trim().toLowerCase() }).lean();

    if (!user) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

   return NextResponse.json(
      {
        message: "User verified",
        user,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}