const express = require('express');
const router = express.Router();
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { uploadVehicleImages, uploadQrImage } = require('../middleware/upload');

const adminController = require('../controllers/adminController');
const vehicleController = require('../controllers/vehicleController');
const pricingController = require('../controllers/pricingController');
const offerController = require('../controllers/offerController');
const bookingController = require('../controllers/bookingController');
const documentController = require('../controllers/documentController');
const paymentController = require('../controllers/paymentController');
const contactController = require('../controllers/contactController');
const cmsController = require('../controllers/cmsController');

router.use(authenticate, authorizeRoles('admin'));

// Dashboard & Reports
router.get('/dashboard', adminController.getDashboardStats);
router.get('/customers', adminController.getCustomers);
router.put('/customers/:id/toggle-status', adminController.toggleCustomerStatus);
router.delete('/customers/:id', adminController.deleteCustomer);
router.get('/reports', adminController.getReports);

// Vehicles & Categories
router.post(
  '/vehicles',
  uploadVehicleImages.fields([{ name: 'mainImage', maxCount: 1 }, { name: 'gallery', maxCount: 9 }]),
  vehicleController.createVehicle
);
router.put(
  '/vehicles/:id',
  uploadVehicleImages.fields([{ name: 'mainImage', maxCount: 1 }, { name: 'gallery', maxCount: 9 }]),
  vehicleController.updateVehicle
);
router.delete('/vehicles/:id', vehicleController.deleteVehicle);
router.delete('/vehicles/:id/images/:imageId', vehicleController.deleteVehicleImage);
router.put('/vehicles/:id/images/reorder', vehicleController.reorderVehicleImages);

router.post('/categories', vehicleController.createCategory);
router.put('/categories/:id', vehicleController.updateCategory);
router.delete('/categories/:id', vehicleController.deleteCategory);

// Pricing
router.post('/pricing', pricingController.createPricing);
router.put('/pricing/:id', pricingController.updatePricing);
router.delete('/pricing/:id', pricingController.deletePricing);

// Offers
router.post('/offers', offerController.createOffer);
router.put('/offers/:id', offerController.updateOffer);
router.delete('/offers/:id', offerController.deleteOffer);

// Bookings & Documents
router.get('/bookings', bookingController.adminListBookings);
router.put('/bookings/:id/status', bookingController.adminUpdateBookingStatus);
router.delete('/bookings/:id', bookingController.adminDeleteBooking);
router.get('/bookings/:id/documents', documentController.adminGetBookingDocuments);
router.get('/documents/:docId/file', documentController.adminStreamDocumentFile);
router.put('/documents/:docId/verify', documentController.adminVerifyDocument);

// Payments & Receipts
router.get('/payments', adminController.getAdminPayments);
router.post('/payments/qr-code', uploadQrImage.single('qrImage'), paymentController.adminUpdateQrCode);
router.put('/payments/:id/approve', paymentController.adminApprovePayment);
router.put('/payments/:id/reject', paymentController.adminRejectPayment);
router.delete('/payments/:id', paymentController.adminDeletePayment);
router.get('/receipts', cmsController.listAdminReceipts);
router.delete('/receipts/:id', cmsController.deleteReceipt);

// Agreements
router.get('/agreements', cmsController.listAgreements);
router.post('/agreements', cmsController.upsertAgreement);
router.delete('/agreements/:id', cmsController.deleteAgreement);

// Rental Rules, Business Settings & YouTube Videos
router.post('/rules', cmsController.createRentalRule);
router.put('/rules/:id', cmsController.updateRentalRule);
router.delete('/rules/:id', cmsController.deleteRentalRule);

router.put('/business', cmsController.updateBusinessSettings);

router.post('/videos', cmsController.createYoutubeVideo);
router.put('/videos/:id', cmsController.updateYoutubeVideo);
router.delete('/videos/:id', cmsController.deleteYoutubeVideo);

// Messages
router.get('/messages', contactController.adminListMessages);
router.put('/messages/:id', contactController.adminUpdateMessage);
router.delete('/messages/:id', contactController.adminDeleteMessage);

module.exports = router;
