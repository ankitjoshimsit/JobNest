import { model, models, Schema } from "mongoose";

const UserSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["candidate", "recruiter"],
      default: "candidate",
    },

    otpVerified: {
      type: Boolean,
      default: false,
    },

    skills: {
      type: [String],
      default: [],
    },

    company: {
      type: String,
      default: "",
    },

    bellPressedLength: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const UserModel =
  models.User || model("User", UserSchema);