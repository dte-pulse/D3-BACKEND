const express = require('express');
const router = express.Router();
const { upload, uploadToS3 } = require('../config/s3');

// File upload endpoint
router.post('/', upload.single('file'), async (req, res) => {
    console.log('Incoming upload request from frontend:');
    console.log(' - body:', req.body);
    console.log(' - file:', req.file);
    try {
        if (!req.file) {
            console.error('Upload rejected: req.file is missing!');
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { originalname, mimetype, buffer } = req.file;
        const fileUrl = await uploadToS3(buffer, originalname, mimetype);

        res.status(200).json({
            message: 'File uploaded successfully',
            fileUrl: fileUrl,
        });
    } catch (error) {
        console.error('Error uploading to S3:', error);
        res.status(500).json({ error: 'Failed to upload file to S3' });
    }
});

module.exports = router;
