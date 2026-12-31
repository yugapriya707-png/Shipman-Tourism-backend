const fs = require('fs');
const path = require('path');
const { Booking, BookingDocument, User } = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../utils/helpers');
const { DOC_UPLOAD_DIR } = require('../middleware/upload');

// POST /api/bookings/:id/documents
const uploadDocuments = asyncHandler(async (req, res) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) throw new ApiError(404, 'Booking not found.');

  if (req.user.role !== 'admin' && booking.userId !== req.user.id) {
    throw new ApiError(403, 'You are not authorized to upload documents for this booking.');
  }

  const files = req.files || {};
  const mapping = [
    { field: 'drivingLicenceFront', type: 'driving_licence_front' },
    { field: 'drivingLicenceBack', type: 'driving_licence_back' },
    { field: 'aadhaarCard', type: 'aadhaar_card' },
  ];

  const saved = [];
  for (const item of mapping) {
    const file = files[item.field]?.[0];
    if (!file) continue;

    // Replace previous upload of same type for this booking
    const existing = await BookingDocument.findOne({
      where: { bookingId: booking.id, documentType: item.type },
    });
    if (existing) {
      if (fs.existsSync(existing.storagePath)) {
        fs.unlinkSync(existing.storagePath);
      }
      await existing.destroy();
    }

    const doc = await BookingDocument.create({
      bookingId: booking.id,
      userId: booking.userId,
      documentType: item.type,
      originalName: file.originalname,
      storedFilename: file.filename,
      mimeType: file.mimetype,
      fileSize: file.size,
      storagePath: file.path,
      verificationStatus: 'Pending',
    });

    saved.push({
      id: doc.id,
      documentType: doc.documentType,
      originalName: doc.originalName,
      mimeType: doc.mimeType,
      fileSize: doc.fileSize,
      verificationStatus: doc.verificationStatus,
    });
  }

  if (!saved.length) {
    throw new ApiError(
      400,
      'Please upload at least one document (drivingLicenceFront, drivingLicenceBack, or aadhaarCard).'
    );
  }

  res.status(201).json({
    success: true,
    message: `${saved.length} document(s) uploaded securely.`,
    data: saved,
  });
});

// GET /api/bookings/my-documents (Customer metadata only — no file paths)
const getMyDocuments = asyncHandler(async (req, res) => {
  const docs = await BookingDocument.findAll({
    where: { userId: req.user.id },
    attributes: ['id', 'bookingId', 'documentType', 'originalName', 'mimeType', 'fileSize', 'verificationStatus', 'rejectionReason', 'createdAt'],
    include: [{ model: Booking, as: 'booking', attributes: ['id', 'bookingCode', 'journeyDate', 'destination', 'bookingStatus'] }],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, data: docs });
});

// GET /api/admin/bookings/:id/documents
const adminGetBookingDocuments = asyncHandler(async (req, res) => {
  const booking = await Booking.findByPk(req.params.id, {
    attributes: ['id', 'bookingCode', 'customerName', 'mobileNumber'],
  });
  if (!booking) throw new ApiError(404, 'Booking not found.');

  const docs = await BookingDocument.findAll({
    where: { bookingId: booking.id },
    attributes: ['id', 'bookingId', 'documentType', 'originalName', 'mimeType', 'fileSize', 'verificationStatus', 'rejectionReason', 'verifiedAt', 'createdAt'],
    order: [['createdAt', 'ASC']],
  });

  res.json({ success: true, data: { booking, documents: docs } });
});

// GET /api/admin/documents/:docId/file (SECURE authenticated file streaming — admin only!)
const adminStreamDocumentFile = asyncHandler(async (req, res) => {
  const doc = await BookingDocument.findByPk(req.params.docId);
  if (!doc) throw new ApiError(404, 'Document not found.');

  // Resolve and guard against path traversal
  const resolved = path.resolve(doc.storagePath);
  if (!resolved.startsWith(path.resolve(DOC_UPLOAD_DIR))) {
    throw new ApiError(403, 'Invalid document path.');
  }

  if (!fs.existsSync(resolved)) {
    throw new ApiError(404, 'Document file missing on server storage.');
  }

  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader('Content-Disposition', `inline; filename="${path.basename(doc.originalName)}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store, private');
  res.sendFile(resolved);
});

// PUT /api/admin/documents/:docId/verify
const adminVerifyDocument = asyncHandler(async (req, res) => {
  const { verificationStatus, rejectionReason } = req.body;
  if (!['Verified', 'Rejected', 'Pending'].includes(verificationStatus)) {
    throw new ApiError(400, 'Invalid verification status.');
  }

  const doc = await BookingDocument.findByPk(req.params.docId);
  if (!doc) throw new ApiError(404, 'Document not found.');

  doc.verificationStatus = verificationStatus;
  doc.rejectionReason = verificationStatus === 'Rejected' ? rejectionReason || 'Unclear document' : null;
  doc.verifiedBy = req.user.id;
  doc.verifiedAt = new Date();
  await doc.save();

  res.json({
    success: true,
    message: `Document marked as ${verificationStatus}.`,
    data: {
      id: doc.id,
      verificationStatus: doc.verificationStatus,
      rejectionReason: doc.rejectionReason,
      verifiedAt: doc.verifiedAt,
    },
  });
});

module.exports = {
  uploadDocuments,
  getMyDocuments,
  adminGetBookingDocuments,
  adminStreamDocumentFile,
  adminVerifyDocument,
};
