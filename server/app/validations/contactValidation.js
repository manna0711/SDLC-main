const Joi = require('joi');

const contactMessageSchema = Joi.object({
  subject: Joi.string().min(3).max(100).required(),
  message: Joi.string().min(5).max(1000).required()
});

const contactReplySchema = Joi.object({
  reply: Joi.string().min(1).max(1000).required()
});

module.exports = {
  contactMessageSchema,
  contactReplySchema
};
