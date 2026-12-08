import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");

  console.log(id); // "123"

  return NextResponse.json({ id });
}


