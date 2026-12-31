const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const ApiError = require('../utils/apiError');

const VEHICLE_UPLOAD_DIR = path.resolve(__dirname, '../uploads/vehicles');
const DOC_UPLOAD_DIR = path.resolve(__dirname, '../uploads/documents');
const QR_UPLOAD_DIR = path.resolve(__dirname, '../uploads/qr');
const PAYMENT_PROOF_DIR = path.resolve(__dirname, '../uploads/payment-proofs');

fs.mkdirSync(VEHICLE_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(DOC_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(QR_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(PAYMENT_PROOF_DIR, { recursive: true });

const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_DOC_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
const ALLOWED_DOC_EXT = ['.jpg', '.jpeg', '.png', '.pdf'];

const vehicleStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, VEHICLE_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `vehicle-${uuidv4()}${ext}`);
  },
});

const docStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, DOC_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `doc-${uuidv4()}${ext}`);
  },
});

const qrStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, QR_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    cb(null, `qr-${uuidv4()}${ext}`);
  },
});

const proofStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, PAYMENT_PROOF_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `proof-${uuidv4()}${ext}`);
  },
});

const uploadVehicleImages = multer({
  storage: vehicleStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPG, JPEG, PNG, and WEBP images are allowed for vehicles.'));
    }
    return cb(null, true);
  },
});

const uploadBookingDocuments = multer({
  storage: docStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 3 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_DOC_MIME.includes(file.mimetype) || !ALLOWED_DOC_EXT.includes(ext)) {
      return cb(new ApiError(400, 'Only JPG, JPEG, PNG, and PDF files are allowed for identity documents.'));
    }
    return cb(null, true);
  },
});

const uploadQrImage = multer({
  storage: qrStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.includes(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPG, JPEG, PNG, and WEBP images are allowed for QR codes.'));
    }
    return cb(null, true);
  },
});

const uploadPaymentProof = multer({
  storage: proofStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_DOC_MIME.includes(file.mimetype) || !ALLOWED_DOC_EXT.includes(ext)) {
      return cb(new ApiError(400, 'Only JPG, JPEG, PNG, and PDF files are allowed for payment proofs.'));
    }
    return cb(null, true);
  },
});

module.exports = {
  uploadVehicleImages,
  uploadBookingDocuments,
  uploadQrImage,
  uploadPaymentProof,
  VEHICLE_UPLOAD_DIR,
  DOC_UPLOAD_DIR,
  QR_UPLOAD_DIR,
  PAYMENT_PROOF_DIR,
};
