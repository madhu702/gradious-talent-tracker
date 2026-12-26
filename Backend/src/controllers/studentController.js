const Student = require("../models/student/Student");
const Application = require("../models/applications/Application");

const getStudentApplications = async (req, res) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Only students allowed" });
    }

    const userId = req.user.userId;

    
    const student = await Student.findOne({ studentId: userId });
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    
    const applications = await Application.find({
      studentId: student._id,
    })
      .populate("driveId")
      .populate("studentId"); 

    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = getStudentApplications;
