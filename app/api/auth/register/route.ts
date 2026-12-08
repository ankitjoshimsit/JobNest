import bcrypt from "bcryptjs";
import { z } from "zod";
import connectToDatabase from "@/lib/mongodb";
import { UserModel } from "@/models/User";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72),
});


export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();

    const existingUser = await UserModel.exists({ email: parsed.data.email });
    if (existingUser) {
      return Response.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await UserModel.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "candidate",
    });

    return Response.json(
      {
        message: "Account created successfully.",
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
      { status: 201 },
    );
  } catch (error) {
    console.log("50")
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return Response.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    }

    console.error("Registration failed:", error);
    return Response.json(
      { error: "Unable to create your account right now. Please try again." },
      { status: 500 },
    );
  }
}
