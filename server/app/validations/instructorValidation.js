const Joi = require("joi");

const instructorRequestSchema = Joi.object({
  bio: Joi.string().min(10).max(500).required(),
  expertise: Joi.array().items(Joi.string().min(2).max(100)).min(1).required(),
  socialLinks: Joi.array().items(
    Joi.object({
      platform: Joi.string().required(),
      url: Joi.string().uri().required()
    })
  ).optional(),
  id: Joi.string().required(),
});

module.exports = {
  instructorRequestSchema,
};
