const Joi = require('joi');

// Initiate course purchase validation
const purchaseInitiateSchema = Joi.object({
    courseId: Joi.string().required(), // Should be a valid MongoDB ObjectId string
});

// Verify payment after Razorpay callback
const purchaseVerifySchema = Joi.object({
    courseId: Joi.string().required(),
    razorpay_order_id: Joi.string().required(),
    razorpay_payment_id: Joi.string().required(),
    razorpay_signature: Joi.string().required(),
});

module.exports = {
    purchaseInitiateSchema,
    purchaseVerifySchema
};
