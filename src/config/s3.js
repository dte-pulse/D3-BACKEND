const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");
const multer = require("multer");
require('dotenv').config();

const s3Client = new S3Client({
    region: process.env.AWS_DEFAULT_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

// Configure Multer to use memory storage
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

/**
 * Uploads a file buffer to S3 and returns the URL
 * @param {Buffer} fileBuffer
 * @param {string} fileName
 * @param {string} mimeType
 * @returns {Promise<string>}
 */
const uploadToS3 = async (fileBuffer, fileName, mimeType) => {
    const bucketName = process.env.S3_BUCKET_NAME;

    // Generating a unique filename to prevent overwrites
    const uniqueId = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const key = `uploads/${uniqueId}-${fileName}`;

    const command = new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
    });

    await s3Client.send(command);

    // Return the S3 key instead of the full URL as requested
    return key;
};

module.exports = {
    s3Client,
    upload,
    uploadToS3,
};
