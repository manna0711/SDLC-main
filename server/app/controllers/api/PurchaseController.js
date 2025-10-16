const Razorpay = require("razorpay");
const Purchase = require("../../models/Purchase");
const Course = require("../../models/Course");
const crypto = require("crypto");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

class PaymentController {
    // 🟣 Initiate course purchase & create Razorpay order
    async initiatePurchase(req, res, next) {
        try {
            console.log("🟩 Initiating purchase...");

            const userId = req.user._id;
            const courseId = req.params.courseId;

            console.log("➡️ User ID:", userId);
            console.log("➡️ Course ID:", courseId);

            const course = await Course.findById(courseId);
            if (!course) {
                console.log("❌ Course not found");
                return res.status(404).json({ message: "Course not found" });
            }

            // Check if already enrolled
            if (course.enrolledStudents.some((s) => s.equals(userId))) {
                console.log("⚠️ User already enrolled");
                return res
                    .status(400)
                    .json({ message: "Already enrolled in this course" });
            }

            // Check if already purchased
            const existing = await Purchase.findOne({
                user: userId,
                course: courseId,
                paymentStatus: "paid",
            });
            if (existing) {
                console.log("⚠️ Purchase already exists");
                return res.status(400).json({ message: "Course already purchased" });
            }

            console.log("💰 Creating Razorpay order...");
            console.log("➡️ Course price:", course.price);

            // Create Razorpay order
            const receiptId = `crs_${courseId.slice(-4)}_usr_${userId.toString().slice(-4)}_${Date.now().toString().slice(-5)}`;

            console.log("🧾 Generated short receipt:", receiptId);

            const order = await razorpay.orders.create({
                amount: course.price * 100, // Amount in paise
                currency: "INR",
                receipt: receiptId, // ✅ now well under 40 chars
            });


            // // Save purchase record
let purchase = await Purchase.findOne({ user: userId, course: courseId });

if (purchase) {
  console.log("⚠️ Existing purchase found. Updating Razorpay order details...");
  purchase.razorpayOrderId = order.id;
  purchase.amount = course.price;
  purchase.paymentStatus = 'created';
  await purchase.save();
} else {
  console.log("🟢 Creating new purchase record...");
  purchase = new Purchase({
    user: userId,
    course: courseId,
    razorpayOrderId: order.id,
    amount: course.price,
    paymentStatus: 'created',
  });
  await purchase.save();
}

            console.log("🧾 Purchase record saved:", purchase._id);

            res.json({
                orderId: order.id,
                amount: order.amount,
                currency: order.currency,
                courseId: courseId,
            });
        } catch (error) {
            console.error("❌ Error in initiatePurchase:", error);
            next(error);
        }
    }

    // 🟡 Verify Razorpay payment and enroll user
    async verifyPurchase(req, res, next) {
        try {
            console.log("🟨 Verifying purchase...");
            const {
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature,
                courseId,
            } = req.body;
            const userId = req.user._id;

            console.log("➡️ Order ID:", razorpay_order_id);
            console.log("➡️ Payment ID:", razorpay_payment_id);
            console.log("➡️ Signature:", razorpay_signature);
            console.log("➡️ Course ID:", courseId);
            console.log("➡️ User ID:", userId);

            // Fetch purchase record
            const purchase = await Purchase.findOne({
                user: userId,
                course: courseId,
                razorpayOrderId: razorpay_order_id,
            });

            if (!purchase) {
                console.log("❌ Purchase not found for verification");
                return res.status(400).json({ message: "Purchase not found" });
            }

            // Verify Razorpay signature
            console.log("🔐 Verifying Razorpay signature...");
            const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
            hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
            const generatedSignature = hmac.digest("hex");

            console.log("🧾 Generated Signature:", generatedSignature);

            if (generatedSignature !== razorpay_signature) {
                console.log("❌ Signature mismatch! Payment failed.");
                purchase.paymentStatus = "failed";
                await purchase.save();
                return res.status(400).json({ message: "Invalid payment signature" });
            }

            console.log("✅ Signature verified successfully!");

            // Mark as paid
            purchase.paymentStatus = "paid";
            purchase.razorpayPaymentId = razorpay_payment_id;
            await purchase.save();

            console.log("💾 Purchase marked as PAID:", purchase._id);

            // Enroll user if not already enrolled
            const course = await Course.findById(courseId);
            if (!course.enrolledStudents.some((s) => s.equals(userId))) {
                course.enrolledStudents.push(userId);
                await course.save();
                console.log("🎓 User enrolled to course:", course._id);
            } else {
                console.log("ℹ️ User already enrolled in course");
            }

            res.json({ message: "Payment verified and enrolled successfully" });
        } catch (error) {
            console.error("❌ Error in verifyPurchase:", error);
            next(error);
        }
    }
}

module.exports = new PaymentController();