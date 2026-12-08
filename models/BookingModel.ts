
import mongoose, {
  Schema,
  model,
  models,
  Types,
  HydratedDocument,
} from "mongoose";

export interface IBooking {
  userId: Types.ObjectId;
  parkingId: Types.ObjectId;
  idempotencyKey: string;
  status: "confirmed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

export type BookingDocument = HydratedDocument<IBooking>;

const BookingSchema = new Schema<IBooking>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    parkingId: {
      type: Schema.Types.ObjectId,
      ref: "Parking",
      required: true,
    },

    idempotencyKey: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Prevent duplicate bookings for the same logical request
BookingSchema.index(
  { userId: 1, idempotencyKey: 1 },
  { unique: true }
);

// Optional business rule:
// One confirmed booking per user per parking lot
BookingSchema.index(
  { userId: 1, parkingId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "confirmed",
    },
  }
);

export const BookingModel =
  (models.Booking as mongoose.Model<IBooking>) ||
  model<IBooking>("Booking", BookingSchema);
