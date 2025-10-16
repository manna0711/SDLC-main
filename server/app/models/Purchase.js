const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const purchaseSchema = new Schema({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    razorpayOrderId: { type: String, required: true },
    razorpayPaymentId: { type: String },
    paymentStatus: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
    amount: { type: Number, required: true },
}, { timestamps: true });

// Prevents duplicate purchases of same course by same user
purchaseSchema.index({ user: 1, course: 1 }, { unique: true });

const PurchaseModel = mongoose.model('Purchase', purchaseSchema);
module.exports = PurchaseModel;
