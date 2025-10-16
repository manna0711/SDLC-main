const express = require('express');
const router = express.Router();
const PaymentController = require('../../controllers/api/PurchaseController');
const { authenticate } = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { purchaseInitiateSchema, purchaseVerifySchema } = require('../../validations/purchaseValidation');

// Initiate purchase and create Razorpay order
router.post('/purchase/:courseId', authenticate, validate(purchaseInitiateSchema, 'params'), PaymentController.initiatePurchase);

// Verify payment and enroll user
router.post('/verify', authenticate, validate(purchaseVerifySchema), PaymentController.verifyPurchase);

module.exports = router;
