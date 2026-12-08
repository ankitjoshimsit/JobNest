
import mongoose, { Schema, Document, Types } from "mongoose";

export interface IEducation {
  qualification: string;
  institution: string;
  course: string;
  specialization: string;
  startYear: string;
  endYear: string;
}

export interface IEmployment {
  companyName: string;
  designation: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  description: string;
}

export interface IProject {
  title: string;
  description: string;
  technologies: string[];
  projectUrl: string;
  startDate: string;
  endDate: string;
}

export interface IPersonalDetails {
  dateOfBirth: string;
  gender: string;
  city: string;
  state: string;
  country: string;
  languages: string[];
  linkedinUrl: string;
  githubUrl: string;
}

export interface IProfileDetails extends Document {
  userId: Types.ObjectId;
  name: string;
  workStatus: "Fresher" | "Working" | "Not Working";
  currentLocation: string;
  mobileNumber: string;
  email: string;
  availabilityToJoin: string;

  resumeUrl: string;
  resumeFileName: string;
  resumeContentType: string;
  resumeData?: Buffer;
  resumeAccessToken?: string;
  resumeUploadedAt?: Date;

  resumeHeadline: string;
  keySkills: string[];
  education: IEducation[];
  employment: IEmployment[];
  projects: IProject[];
  personalDetails: IPersonalDetails;
}

const EducationSchema = new Schema(
  {
    qualification: { type: String, default: "" },
    institution: { type: String, default: "" },
    course: { type: String, default: "" },
    specialization: { type: String, default: "" },
    startYear: { type: String, default: "" },
    endYear: { type: String, default: "" },
  },
  { _id: false }
);

const EmploymentSchema = new Schema(
  {
    companyName: { type: String, default: "" },
    designation: { type: String, default: "" },
    employmentType: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    currentlyWorking: { type: Boolean, default: false },
    description: { type: String, default: "" },
  },
  { _id: false }
);

const ProjectSchema = new Schema(
  {
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    technologies: { type: [String], default: [] },
    projectUrl: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
  },
  { _id: false }
);

const PersonalDetailsSchema = new Schema(
  {
    dateOfBirth: { type: String, default: "" },
    gender: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    country: { type: String, default: "India" },
    languages: { type: [String], default: [] },
    linkedinUrl: { type: String, default: "" },
    githubUrl: { type: String, default: "" },
  },
  { _id: false }
);

const ProfileDetailsSchema = new Schema<IProfileDetails>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    name: { type: String, required: true, trim: true },

    workStatus: {
      type: String,
      enum: ["Fresher", "Working", "Not Working"],
      default: "Fresher",
      required: true,
    },

    currentLocation: { type: String, default: "", trim: true },
    mobileNumber: { type: String, default: "", trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },

    availabilityToJoin: {
      type: String,
      default: "Immediately",
      required: true,
    },

    // Existing resume storage
    resumeUrl: { type: String, default: "", trim: true },
    resumeFileName: { type: String, default: "", trim: true },
    resumeContentType: { type: String, default: "", select: false },
    resumeData: { type: Buffer, select: false },
    resumeAccessToken: { type: String, select: false, index: true },
    resumeUploadedAt: { type: Date },

    // New sections
    resumeHeadline: { type: String, default: "", maxlength: 250 },
    keySkills: { type: [String], default: [] },
    education: { type: [EducationSchema], default: [] },
    employment: { type: [EmploymentSchema], default: [] },
    projects: { type: [ProjectSchema], default: [] },
    personalDetails: {
      type: PersonalDetailsSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

const ProfileDetails =
  mongoose.models.ProfileDetails ||
  mongoose.model<IProfileDetails>(
    "ProfileDetails",
    ProfileDetailsSchema
  );

export default ProfileDetails;
