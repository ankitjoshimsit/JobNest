import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import ProfileDetails from "@/models/ProfileDetails";

export async function GET(request: NextRequest) {
  try {
   const search = request.nextUrl.searchParams
      .get("search")
      ?.trim();

    console.log("Search:", search);
    if (!search) {
      return NextResponse.json(
        { message: "Search value is required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Escape special regex characters
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const users = await ProfileDetails.find({
      $or: [
        {
          currentLocation: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          email: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          name: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          workStatus: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ],
    })
      .select("name email currentLocation workStatus")
      .limit(50)
      .lean();

    return NextResponse.json(
      { users },
      { status: 200 }
    );
  } catch (error) {
    console.error("SEARCH USERS ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}