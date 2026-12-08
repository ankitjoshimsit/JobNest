import { Schema, model, models } from "mongoose";

const CompanySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    industry: {
      type: String,
      required: true,
      trim: true,
    },

    employeeCount: {
      type: Number,
      required: true,
      min: 1,
    },

    pinCode: {
      type: String,
      required: true,
      match: /^\d{6}$/,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    website: {
      type: String,
      default: "",
    },

    logo: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const CompanyModel =
  models.Company || model("Company", CompanySchema);