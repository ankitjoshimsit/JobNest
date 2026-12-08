
import mongoose, {
  Schema,
  model,
  models,
  Types,
  HydratedDocument,
} from "mongoose";

export interface IParking {
  name: string;
  location: string;
  totalSlots: number;
  available: number;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

export type ParkingDocument = HydratedDocument<IParking>;

const ParkingSchema = new Schema<IParking>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    totalSlots: {
      type: Number,
      required: true,
      min: 0,
    },

    available: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

ParkingSchema.index({ location: 1, status: 1 });

export const ParkingModel =
  (models.Parking as mongoose.Model<IParking>) ||
  model<IParking>("Parking", ParkingSchema);
