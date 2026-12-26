const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  title: String,
  message: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  recipients: [
    {
      studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      isRead: { type: Boolean, default: false },
      readAt: Date
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Notification", notificationSchema);
