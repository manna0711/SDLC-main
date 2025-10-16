const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");
const sendEmail = require("../../utils/sendEmail");
const fs = require("fs");
const path = require("path");
const Joi = require("joi");
const { profileUpdateSchema } = require("../../validations/profileValidation");
const slugify = require('../../utils/slugify');

class AuthController {
    // Register new user with OTP email verification
    async register(req, res, next) {
        try {
            const { name, email, password } = req.body;

            // Validate that profile image is uploaded
            if (!req.file) {
                return res.status(400).json({ message: "Profile image is required" });
            }

            const existingUser = await User.findOne({ email });
            if (existingUser) return res.status(400).json({ message: "User already exists" });

            const hashedPassword = await bcrypt.hash(password, 10);
            // Generate OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const slugify = require('../../utils/slugify');
            const slug = slugify(name);
            const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

            const profileImage = `/uploads/users/${req.file.filename}`;

            const user = new User({
                name,
                email,
                password: hashedPassword,
                role: "User",
                profileImage,
                otp,
                otpExpires,
                isVerified: false,
                slug
            });
            await user.save();

            // Send OTP email
            if (sendEmail) {
                await sendEmail(
                    email,
                    "Verify your email",
                    `Your verification code is: ${otp}`
                );
            }

            res.status(201).json({ message: "Registration successful. Please verify your email." });
        } catch (err) {
            next(err);
        }
    }

    // Verify email with OTP
    async verifyEmail(req, res, next) {
        try {
            const { email, otp } = req.body;
            const user = await User.findOne({ email });
            if (!user) return res.status(404).json({ message: "User not found" });
            if (user.isVerified) return res.status(400).json({ message: "Already verified" });
            if (user.otp !== otp || user.otpExpires < Date.now()) {
                return res.status(400).json({ message: "Invalid or expired OTP" });
            }
            user.isVerified = true;
            user.otp = undefined;
            user.otpExpires = undefined;
            await user.save();
            res.json({ message: "Email verified successfully" });
        } catch (err) {
            next(err);
        }
    }

    // Resend OTP for email verification
    async resendOtp(req, res, next) {
        try {
            const { email } = req.body;
            const user = await User.findOne({ email });
            if (!user) return res.status(404).json({ message: "User not found" });
            if (user.isVerified) return res.status(400).json({ message: "Already verified" });
            // Generate new OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const otpExpires = Date.now() + 3 * 60 * 1000; // 3 minutes
            user.otp = otp;
            user.otpExpires = otpExpires;
            await user.save();
            // Send OTP email
            if (sendEmail) {
                await sendEmail(
                    email,
                    "Resend Verification OTP",
                    `Your new verification code is: ${otp}`
                );
            }
            res.json({ message: "OTP resent to your email." });
        } catch (err) {
            next(err);
        }
    }

    // Login (prevent login if not verified or blocked)
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const user = await User.findOne({ email });
            if (!user) return res.status(400).json({ message: "Invalid credentials" });
            if (user.isBlocked) return res.status(403).json({ message: "User is blocked" });
            if (!user.isVerified) return res.status(403).json({ message: "Please verify your email first." });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

            const token = jwt.sign(
                { id: user._id, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            res.status(200).json({ message: "Login successful", token, user });
        } catch (err) {
            next(err);
        }
    }

    // Get current user's profile info
    async getProfile(req, res, next) {
        try {
            const user = await User.findById(req.user.id).select('-password');
            if (!user) return res.status(404).json({ message: "User not found" });
            res.json({ user });
        } catch (err) {
            next(err);
        }
    }

    // Update profile (with image replacement)
    async updateProfile(req, res, next) {
        try {
            const userId = req.user.id;
            const { name } = req.body;
            // Validate name
            const { error } = profileUpdateSchema.validate({ name });
            if (error) {
                return res.status(400).json({ message: "Validation error", details: error.details.map(d => d.message) });
            }
            const user = await User.findById(userId);
            if (!user) return res.status(404).json({ message: "User not found" });

            // If a new profile image is uploaded
            if (req.file) {
                // delete old image if exists
                if (user.profileImage) {
                    // Construct the correct path to the old image
                    // user.profileImage is stored as "/uploads/users/filename.jpg"
                    // We need to go from controllers/api to server root, then add uploads path
                    const oldImagePath = path.join(__dirname, "../../..", user.profileImage);
                    if (fs.existsSync(oldImagePath)) {
                        fs.unlinkSync(oldImagePath);
                        console.log(`Deleted old profile image: ${oldImagePath}`);
                    }
                }
                user.profileImage = `/uploads/users/${req.file.filename}`;
            }
            if (name) {
                user.name = name;
                user.slug = slugify(name);
            }
            await user.save();
            res.status(200).json({ message: "Profile updated successfully", user });
        } catch (err) {
            next(err);
        }
    }

    // Send OTP for password reset
    async forgotPassword(req, res, next) {
        try {
            const { email } = req.body;
            const user = await User.findOne({ email });
            if (!user) return res.status(404).json({ message: "User not found" });
            // Generate OTP
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
            user.otp = otp;
            user.otpExpires = otpExpires;
            await user.save();
            // Send OTP email
            if (sendEmail) {
                await sendEmail(
                    email,
                    "Password Reset OTP",
                    `Your password reset code is: ${otp}`
                );
            }
            res.json({ message: "OTP sent to your email." });
        } catch (err) {
            next(err);
        }
    }

    // Reset password with OTP
    async resetPassword(req, res, next) {
        try {
            const { email, otp, newPassword } = req.body;

            // Validate password strength
            if (!newPassword || newPassword.length < 6) {
                return res.status(400).json({ message: "Password must be at least 6 characters long" });
            }

            const user = await User.findOne({ email });
            if (!user) return res.status(404).json({ message: "User not found" });
            if (user.otp !== otp || user.otpExpires < Date.now()) {
                return res.status(400).json({ message: "Invalid or expired OTP" });
            }
            user.password = await bcrypt.hash(newPassword, 10);
            user.otp = undefined;
            user.otpExpires = undefined;
            await user.save();
            res.json({ message: "Password reset successful." });
        } catch (err) {
            next(err);
        }
    }
}

module.exports = new AuthController();