const bcrypt = require("bcryptjs");
const dotenv = require("dotenv").config();
const jwt = require("jsonwebtoken");
const User = require("../models/users/User");
const Application = require("../models/applications/Application");
const Student = require("../models/student/Student");
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not defined");
  process.exit(1);
}

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const emailLower = email.toLowerCase();

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({ email: emailLower });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email:emailLower,
      password: hashed,
      role: "STUDENT"
    });

    res.status(201).json({ message: "Registered successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// login 
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const emailLower = email.toLowerCase(); 

    const user = await User.findOne({ email:emailLower });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        email: user.email
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      // token,
      role: user.role
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


//google login
const googleLogin = async (req, res) => {
  try {
    const { tokenId } = req.body;
    const ticket = await client.verifyIdToken({
      idToken: tokenId,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name } = payload;
    const emailLower = email.toLowerCase(); 
    const [firstName, ...rest] = name.split(" ");
    const lastName = rest.join(" ") || " ";

    // Check if User exists
    let user = await User.findOne({ email:emailLower });
    if (!user) {
      user = await User.create({
        name,
        email:emailLower,
        // password: "", 
        password: await bcrypt.hash(Math.random().toString(36), 10),
        role: "STUDENT",
      });
    }

    let student = await Student.findOne({ studentId: user._id });
    if (!student) {
      // Create Student record
      student = await Student.create({
        studentId: user._id,
        firstName,
        lastName,
        email:emailLower,
        rollNo: `G-${Date.now()}`, 
      });
    }
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        email: user.email,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      token,
      role: user.role,
      studentId: student._id, 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Google login failed" });
  }
};



//applydrive
const applyDrive = async (req, res) => {
  try {
    const driveId = req.params.driveId;
    // const studentId = req.user.Id; 
    const studentId = req.user.userId; 

    const application = await Application.create({
      student: studentId,
      drive: driveId
    });

    res.status(201).json({
      message: "Applied successfully",
      application
    });
  } catch (err) {
    res.status(400).json({
      message: "Apply failed",
      error: err.message
    });
  }
};


module.exports = { registerUser, loginUser ,googleLogin, applyDrive};
