import connectToDatabase from "../../../../lib/mongodb";
import ParkingSlotModel from "../../../../models/ParkingSlot";

export const runtime = "nodejs";

export async function POST(request: Request) {
 const body: unknown = await request.json().catch(() => null);

  if (typeof body !== "object" || body === null) {
    return Response.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const { slotCode, userId } = body as Record<string, unknown>;

  if (
    typeof slotCode !== "string" ||
    !slotCode.trim() ||
    typeof userId !== "string" ||
    !userId.trim()
  ) {
    return Response.json(
      { message: "slotCode and userId are required" },
      { status: 400 }
    );
  }

  const code = slotCode.trim().toUpperCase();

  try {
    await connectToDatabase();

    // The availability check and reservation happen in one atomic write.
    const bookedSlot = await ParkingSlotModel.findOneAndUpdate(
      { code, status: "available" },
      {
        $set: {
          status: "booked",
          bookedBy: userId.trim(),
          bookedAt: new Date(),
        },
      },
      { new: true }
    );

    if (bookedSlot) {
      return Response.json({
        message: "Booking confirmed",
        slot: bookedSlot,
      });
    }

    // This read only determines which error to return.
    const slotExists = await ParkingSlotModel.exists({ code });

    if (!slotExists) {
      return Response.json({ message: "Slot not found" }, { status: 404 });
    }

    return Response.json(
      { message: "Slot is already booked" },
      { status: 409 }
    );
  } catch (error) {
    console.error("Parking booking failed", error);
    return Response.json({ message: "Booking failed" }, { status: 500 });
  }
}