const mongoose = require("mongoose");

const driveSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    jobRole: {
      type: String,
      required: true,
    },

    jobType: {
      type: String,
      enum: ["FULL_TIME", "INTERNSHIP"],
      default: "FULL_TIME",
    },

    eligibility: {
      minCGPA: {
        type: Number,
        required: true,
      },
      allowedBranches: [String],
      passoutYear: Number,
    },

    driveDate: {
      type: Date,
      required: true,
    },

    location: [String],

    salaryPackage: {
      type: String,
    },

    status: {
      type: String,
      enum: ["UPCOMING", "ONGOING", "COMPLETED"],
      default: "UPCOMING",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Drive", driveSchema);
