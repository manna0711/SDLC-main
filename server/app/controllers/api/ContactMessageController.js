const ContactMessage = require("../../models/ContactMessage");
const User = require("../../models/User");
const sendEmail = require("../../utils/sendEmail");

class ContactMessageController {
  // User submits a contact message
  async createMessage(req, res, next) {
    try {
      const { subject, message } = req.body;
      const user = req.user;
      const contactMessage = new ContactMessage({
        user: user._id,
        name: user.name,
        email: user.email,
        subject,
        message
      });
      await contactMessage.save();
      // Debug log for user and email
    //   console.log('DEBUG user:', user);
    //   console.log('DEBUG user.email:', user.email);
      // Check for user email before sending
      if (!user.email) {
        return res.status(400).json({ message: "User email not found. Cannot send confirmation email." });
      }
      await sendEmail(
        user.email,
        `We received your message: ${subject}`,
        `Hi ${user.name},\n\nThank you for contacting us. We have received your message and will get back to you soon.\n\nMessage: ${message}`
      );
      res.status(201).json({ message: "Message sent successfully", contactMessage });
    } catch (error) {
      next(error);
    }
  }

  // Admin replies to a contact message
  async replyToMessage(req, res, next) {
    try {
      const { id } = req.params;
      const { reply } = req.body;
      const contactMessage = await ContactMessage.findById(id).populate('user');
      if (!contactMessage) {
        return res.status(404).json({ message: "Contact message not found" });
      }
      contactMessage.reply = reply;
      contactMessage.repliedAt = new Date();
      await contactMessage.save();
      // Debug log for contactMessage and email
    //   console.log('DEBUG contactMessage:', contactMessage);
    //   console.log('DEBUG contactMessage.email:', contactMessage.email);
      // Check for contactMessage.email before sending
      if (!contactMessage.email) {
        return res.status(400).json({ message: "User email not found. Cannot send reply email." });
      }
      await sendEmail(
        contactMessage.email,
        `Reply to your message: ${contactMessage.subject}`,
        `Hi ${contactMessage.name},\n\nAdmin replied to your message:\n${reply}`
      );
      res.json({ message: "Reply sent to user", contactMessage });
    } catch (error) {
      next(error);
    }
  }

  // Admin: get all messages
  async getAllMessages(req, res, next) {
    try {
      const messages = await ContactMessage.find().populate('user').sort({ createdAt: -1 });
      res.json(messages);
    } catch (error) {
      next(error);
    }
  }

  // Admin: get single message
  async getMessageById(req, res, next) {
    try {
      const { id } = req.params;
      const message = await ContactMessage.findById(id).populate('user');
      if (!message) return res.status(404).json({ message: "Message not found" });
      res.json(message);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ContactMessageController();
