const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinary');

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'resumes',          // Cloudinary folder
    resource_type: 'raw',       // PDF/DOC support
    public_id: (req, file) => `${req.user.userId}_${Date.now()}`, // Custom filename
  },
});

const upload = multer({ storage ,limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
 });

module.exports = upload;
