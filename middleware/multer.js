const path = require('path');
const multer = require('multer');
const fs = require('fs');

// Define the public folder path
const publicFolder = path.join(__dirname, '../uploads/');

// Ensure the public folder exists
if (!fs.existsSync(publicFolder)) {
    fs.mkdirSync(publicFolder, { recursive: true });
}

// Set up multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, publicFolder); // Specify the destination directory as the public folder
    },
    filename: (req, file, cb) => {
        // Use the current timestamp and original file name
        cb(null, Date.now() + '-' + file.originalname);
    },
});

// Set up multer upload with limits
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 5, // 5MB (adjust this size as needed)
    },
});

// Export the upload middleware
module.exports = upload;
