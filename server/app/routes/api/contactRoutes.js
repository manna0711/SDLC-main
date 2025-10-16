const express = require("express");
const router = express.Router();
const { authenticate, authorize } = require("../../middlewares/auth");
const ContactMessageController = require("../../controllers/api/ContactMessageController");
const validate = require("../../middlewares/validate");
const { contactMessageSchema, contactReplySchema } = require("../../validations/contactValidation");

// User: submit a contact message (must be logged in)
router.post("/user-contact", authenticate, validate(contactMessageSchema), ContactMessageController.createMessage);

// Admin: get all messages
router.get("/contact-messages", authenticate, authorize("manage_contact_messages"), ContactMessageController.getAllMessages);

// Admin: get single message by id
router.get("/contact-messages/:id", authenticate, authorize("manage_contact_messages"), ContactMessageController.getMessageById);

// Admin: reply to a message
router.post("/contact-messages/:id/reply", authenticate, authorize("manage_contact_messages"), validate(contactReplySchema), ContactMessageController.replyToMessage);

module.exports = router;
