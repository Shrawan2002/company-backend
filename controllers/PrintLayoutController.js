const multer = require('multer');
const path = require('path');
const Print = require('../models/PrintLayoutModel');
const { uploadPath } = require('../config');
const fs = require('fs');


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath || './uploads');
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${Date.now()}${ext}`);
    }
});

const upload = multer({ storage });

exports.createPrintLayout = [upload.single('image'), async (req, res) => {
    try {
        const printData = new Print();
        if (req.file) {
            printData.image = req.file.path;
        } else {
            return res.status(400).json({ success: false, message: 'Image file is required' });
        }

        await printData.save();
        res.json({ success: true, data: printData });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
}];



exports.getAllImages = (req, res) => {
    fs.readdir(uploadPath, (err, files) => {
        if (err) {
            return res.status(500).json({ message: 'Unable to retrieve images', error: err });
        }

        const imageFiles = files.filter(file => {
            return file.endsWith('.jpg') || file.endsWith('.jpeg') || file.endsWith('.png') || file.endsWith('.gif');
        });
        res.json({ images: imageFiles });
    });
};

exports.getSingleImage = (req, res) => {
    const imageId = req.params.id;
    const imagePath = path.join(uploadPath, imageId);
    fs.stat(imagePath, (err, stats) => {
        if (err || !stats.isFile()) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }
        res.sendFile(imagePath);
    });
};