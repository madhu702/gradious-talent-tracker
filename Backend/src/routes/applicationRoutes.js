const express = require("express");
const router = express.Router();
const Student = require("../models/student/Student");
const Drive = require("../models/admin/Drive"); 
const Application = require("../models/applications/Application");
const Notification = require("../models/notification/Notification");
const authMiddleware = require("../middlewares/authMiddleware");
const  getStudentApplications  = require("../controllers/studentController");
const adminOnly = require("../middlewares/adminOnly");

router.post("/student/drives/:driveId/apply", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Only students can apply" });
    }

    const userId = req.user.userId;
    const driveId = req.params.driveId;

    const student = await Student.findOne({ studentId: userId });
    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const drive = await Drive.findById(driveId);
    if (!drive) {
      return res.status(404).json({ message: "Drive not found" });
    }

    const alreadyApplied = await Application.findOne({
      studentId: student._id,
      driveId,
    });

    if (alreadyApplied) {
      return res.status(200).json({
        message: "Already applied",
        application: alreadyApplied,
      });
    }

    const application = await Application.create({
      studentId: student._id,
      driveId,
    });

    res.status(201).json({
      message: "Applied successfully",
      application,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Apply failed", error: err.message });
  }
});


//student status 
router.get(
  "/student/drive/:driveId/status",
  authMiddleware,
  async (req, res) => {
    try {
      if (req.user.role !== "STUDENT")
        return res.status(403).json({ message: "Only students allowed" });

      const student = await Student.findOne({ studentId: req.user.userId });
      if (!student)
        return res.status(404).json({ message: "Student profile not found" });

      const application = await Application.findOne({
        studentId: student._id,
        driveId: req.params.driveId,
      });

      if (!application)
        return res.status(404).json({ message: "Application not found" });

      res.json(application);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message });
    }
  }
);


router.get("/student/notifications", authMiddleware, async (req, res) => {
  try {
    console.log("JWT USER:", req.user);

    const student = await Student.findOne({
      studentId: req.user.userId
    });

    console.log("STUDENT FOUND:", student);

    if (!student) {
      return res.status(404).json({ message: "Student profile not found" });
    }

    const notifications = await Notification.find({
      "recipients.studentId": student._id
    });

    console.log("NOTIFICATIONS:", notifications);

    res.json(notifications);
  } catch (err) {
    console.error("NOTIFICATION ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

router.get("/student/applications", authMiddleware, getStudentApplications);

router.get("/applications/drive/:driveId", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin only" });
    }
    const apps = await Application.find({
      driveId: req.params.driveId,
    }).populate("studentId");

    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

//registered student list 
router.get("/admin/students", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "ADMIN") {
      return res.status(403).json({ message: "Admin only" });
    }

    // fetch all students from Student collection
    const students = await Student.find()
      .select("-password") 
      .sort({ createdAt: -1 }); 

    res.json(students);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});


router.put("/admin/application/:id/status", authMiddleware, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !["Applied","Shortlisted","Interview","Selected","Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // Find and update application
    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    application.updatedAt = new Date();
    await application.save();

    // Populate for response
    await application.populate("studentId", "firstName lastName email");
    await application.populate("driveId", "companyName jobRole");

    // Emit to student if online
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");
    const socketId = onlineUsers.get(application.studentId._id.toString());
    if (socketId) {
      io.to(socketId).emit("application_status_updated", {
        applicationId: application._id,
        status: application.status,
        updatedAt: application.updatedAt,
        drive: application.driveId
      });
    }

    res.json({ message: "Application status updated", application });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed", error: err.message });
  }
});

module.exports = router;
