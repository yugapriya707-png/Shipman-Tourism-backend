const { ContactMessage } = require('../models');
const ApiError = require('../utils/apiError');
const { asyncHandler, parsePagination, buildMeta } = require('../utils/helpers');
const { COMPANY_DETAILS, PAYMENT_RULES } = require('../utils/constants');

// GET /api/company
const getCompanyInfo = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      ...COMPANY_DETAILS,
      paymentRules: PAYMENT_RULES,
    },
  });
});

// POST /api/contact
const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, phone, email, subject, message } = req.body;
  if (!name || !phone || !subject || !message) {
    throw new ApiError(400, 'Name, phone number, subject, and message are required.');
  }

  const record = await ContactMessage.create({
    name,
    phone,
    email: email || null,
    subject,
    message,
    status: 'New',
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for contacting SHIPMAN TOURISM! Our team will reach out shortly.',
    data: record,
  });
});

// GET /api/admin/messages
const adminListMessages = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, 15, 100);
  const { count, rows } = await ContactMessage.findAndCountAll({
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });
  res.json({ success: true, data: rows, meta: buildMeta(count, page, limit) });
});

// PUT /api/admin/messages/:id
const adminUpdateMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByPk(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found.');
  if (req.body.status) msg.status = req.body.status;
  if (req.body.adminReply !== undefined) msg.adminReply = req.body.adminReply;
  await msg.save();
  res.json({ success: true, message: 'Message updated.', data: msg });
});

// DELETE /api/admin/messages/:id
const adminDeleteMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByPk(req.params.id);
  if (!msg) throw new ApiError(404, 'Message not found.');
  await msg.destroy();
  res.json({ success: true, message: 'Inquiry deleted.' });
});

module.exports = { getCompanyInfo, submitContactMessage, adminListMessages, adminUpdateMessage, adminDeleteMessage };
