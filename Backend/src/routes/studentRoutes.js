const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const Student = require("../models/student/Student");
const multer = require("multer");
const path = require("path");
const upload = require('../utils/upload'); // Multer + Cloudinary
const cloudinary = require('../utils/cloudinary');
const axios = require("axios");


router.post("/profile", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Students only" });
    }

    const { name, rollNo, department } = req.body;

    if (!name || !rollNo || !department) {
      return res.status(400).json({ message: "All fields required" });
    }

    const profile = await Student.findOneAndUpdate(
      { studentId: req.user.userId },
      {
        studentId: req.user.userId,
        name,
        email: req.user.email,
        rollNo,
        department,
      },
      { upsert: true, new: true },
    );

    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Students only" });
    }

    const student = await Student.findOne({
      studentId: req.user.userId,
    });

    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId; 
    const updateData = req.body;

    const student = await Student.findOneAndUpdate(
      { studentId: userId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Update failed", error: err.message });
  }
});

router.post('/profile/resume', authMiddleware, upload.single('resume'), async (req, res) => {
  try {
    console.log('req.user:', req.user);
    console.log('req.file:', req.file);

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const student = await Student.findOne({ studentId: req.user.userId });
    if (!student) return res.status(404).json({ message: 'Student not found' });

    // Delete old resume if exists
    if (student.resume && student.resume.publicId) {
      await cloudinary.uploader.destroy(student.resume.publicId, { resource_type: 'raw' });
    }

    // Save new resume info
    student.resume = {
      fileName: req.file.originalname,
      filePath: req.file.path,       
      uploadedAt: new Date(),
      publicId: req.file.filename,
    };

    await student.save();

    res.json({
      message: 'Resume uploaded successfully',
      resume: student.resume,
    });
  } catch (err) {
    console.error('Resume upload error:', err);
    res.status(500).json({
      message: 'Resume upload failed',
      error: err.message,
    });
  }
});

router.get("/resume/download", async (req, res) => {
  try {
    const { url, name } = req.query;

    if (!url) {
      return res.status(400).send("Resume URL missing");
    }

    const response = await axios({
      method: "GET",
      url,
      responseType: "stream",
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${name || "resume.pdf"}"`
    );

    res.setHeader("Content-Type", "application/pdf");

    response.data.pipe(res);
  } catch (error) {
    console.error("Resume download error:", error.message);
    res.status(500).send("Failed to download resume");
  }
});

module.exports = router;
