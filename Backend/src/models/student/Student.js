const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    firstName: { type: String, required: true },
    lastName: { type: String, required: true },

    email: { type: String, required: true },
    rollNo: { type: String, required: true, unique: true },
    department: String,
    cgpa: Number,
    mobileNo: String,
    location: String,
    qualifications: {
      education: String,
      skills: [String],
    },
    placementStatus: {
      type: String,
      enum: ["Not Placed", "Placed"],
      default: "Not Placed",
    },
    resume: {
      fileName: String,
      filePath: String,
      uploadedAt: Date,
      publicId: String,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Student", studentSchema);
