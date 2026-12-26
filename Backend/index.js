const express = require("express");
const connectDB = require("./src/cofig/connectDB");
const cors = require("cors");
const mongoose = require("mongoose");
const Drive  = require("./src/models/admin/Drive");
const Student = require("./src/models/student/Student");
const authMiddleware = require("./src/middlewares/authMiddleware");
const adminOnly = require("./src/middlewares/adminOnly");
// const router = require("./src/routes/authRoutes");
const dotenv = require("dotenv").config();
const authRoutes = require("./src/routes/authRoutes");
const applicationRoutes = require("./src/routes/applicationRoutes");
const studentRoutes = require("./src/routes/studentRoutes");
const Notification = require("./src/models/notification/Notification");
const jwt = require("jsonwebtoken");
const app = express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// app.options("*", cors());

app.set("trust proxy", 1);
const fs = require("fs");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");

const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

app.use(helmet());
app.use(morgan("dev"));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

// app.use(limiter);
app.use("/api/auth/login", limiter);

const compression = require("compression");
app.use(compression());

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    // origin: process.env.NODE_ENV === "production"
    //   ? process.env.CLIENT_URL
    //   : "http://localhost:5173",
    origin: "http://localhost:5173",
    credentials: true
  }
});

connectDB();

// app.use(cors({
//   // origin: process.env.NODE_ENV === "production" 
//   //   ? process.env.CLIENT_URL
//   //   : "http://localhost:5173",
//   origin: "http://localhost:5173",
//   credentials: true
// }));


app.use((req, res, next) => {
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
  next();
});

app.use(express.json());

//create drive
app.post(
  "/api/m1/drives/create",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const driveData = {
        ...req.body,
        createdBy: req.user.userId,  
      };
      const driveCreated = await Drive.create(driveData);
      res.status(201).json({
        status: "success",
        message: "Drive created successfully",
        driveCreated,
      });
    } catch (err) {
      res.status(400).json({
        status: "error",
        message: err.message,
      });
    }
  }
);

//list drive
app.get("/api/m1/drives", async (req, res) => {
  try {
    const drives = await Drive.aggregate([
      {
        $addFields: {
          statusOrder: {
            $switch: {
              branches: [
                { case: { $eq: ["$status", "ONGOING"] }, then: 0 },
                { case: { $eq: ["$status", "UPCOMING"] }, then: 1 },
                { case: { $eq: ["$status", "COMPLETED"] }, then: 2 },
              ],
              default: 3,
            },
          },
        },
      },
      {
        $sort: {
          statusOrder: 1,   
          driveDate: 1,    
        },
      },
    ]);
    res.json({
      status: "success",
      message: "Drives fetched successfully",
      drives,
    });
  } catch (err) {
    res.status(500).json(err);
  }
});

//update drive
app.put("/api/m1/drives/:driveId" ,authMiddleware,adminOnly, async(req,res)=>{
    try{
        const driveId = req.params.driveId;

        if (!mongoose.Types.ObjectId.isValid(driveId)) {
  return res.status(400).json({ message: "Invalid drive ID" });
}

        const driveFound = await Drive.findById(driveId);
        if(!driveFound){
            throw new Error("drive not found");
        }
       const driveUpdated = await Drive.findByIdAndUpdate(
            driveId,
            {title:req.body.title, description:req.body.description},
            {
                new:true,
            }
        );
        res.json({
            status:"Drive updated successfully",
            driveUpdated,
        })
    }catch(err){
return res.status(500).json({ message: err.message });
    }
});

//fetch single drive
app.get("/api/m1/drives/:driveId", async(req,res)=>{
    try{
      const driveId = req.params.driveId;
      if (!mongoose.Types.ObjectId.isValid(driveId)) {
      return res.status(400).json({
        message: "Invalid drive ID",
      });
    }
      const driveFound = await Drive.findById(driveId);
      res.json({
        status:"drive fetched successfully",
        driveFound,
      })
    }catch(err){
        return res.status(500).json({ message: err.message });
    }
})
//delete drive
app.delete("/api/m1/drives/:driveId" ,authMiddleware,adminOnly, async(req,res)=>{
    try{
    const driveId = req.params.driveId;

    if (!mongoose.Types.ObjectId.isValid(driveId)) {
  return res.status(400).json({ message: "Invalid drive ID" });
}

    const driveFound = await Drive.findByIdAndDelete(driveId);
    res.json({
        message:"post deleted succesfully",
        driveFound,
    })
}
catch(err){
    return res.status(500).json({ message: err.message });
}
})
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const uploadDir = path.join(__dirname, "uploads/resumes");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

//routes
app.use("/api/auth", authRoutes);
app.use("/api", applicationRoutes);
app.use("/api/student", studentRoutes);

//----------Notification Section---------------

// Store online users
const onlineUsers = new Map();

app.set("io", io);
app.set("onlineUsers", onlineUsers);

/* -------- SOCKET CONNECTION ---------------- */
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
 
  socket.on("register", (userId) => {
    console.log("User registered:", userId);
    onlineUsers.set(userId, socket.id);
  });

  socket.on("disconnect", () => {
    for (let [key, value] of onlineUsers.entries()) {
      if (value === socket.id) onlineUsers.delete(key);
    }
  });
});

/* ---------------- ADMIN SEND NOTIFICATION ---------------- */
app.post(
  "/api/admin/notify",
  authMiddleware,
  adminOnly,
  async (req, res) => {

    const { title, message, studentIds } = req.body;

    // VALIDATION
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({
        message: "studentIds must be a non-empty array"
      });
    }

    const adminId = req.user.userId;

    const notification = await Notification.create({
      title,
      message,
      createdBy: adminId,
      recipients: studentIds.map(id => ({ studentId: id }))
    });

    // Emit to online students
    studentIds.forEach(studentId => {
      const socketId = onlineUsers.get(studentId.toString());
      if (socketId) {
        io.to(socketId).emit("new_notification", {
          title,
          message,
          notificationId: notification._id
        });
      }
    });

    res.json({ success: true });
  }
);

/*------------ STUDENT FETCH NOTIFICATIONS ----------*/
app.get("/api/student/:id/notifications",authMiddleware, async (req, res) => {

   if (req.user.userId !== req.params.id) {
    return res.status(403).json({ message: "Unauthorized" });
  }
  const notifications = await Notification.find({
    "recipients.studentId": req.params.id
  }).sort({ createdAt: -1 });

  res.json(notifications);
});

/*------------- MARK AS READ -----------*/
app.patch(
  "/api/notification/:id/read/:studentId",
  authMiddleware,
  async (req, res) => {

    if (req.user.userId !== req.params.studentId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await Notification.updateOne(
      { _id: req.params.id, "recipients.studentId": req.params.studentId },
      {
        $set: {
          "recipients.$.isRead": true,
          "recipients.$.readAt": new Date()
        }
      }
    );

    res.json({ success: true });
  }
);

server.listen(PORT, () => {
  console.log(`Server and Socket running on port ${PORT}`);
});


