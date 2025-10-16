const Joi = require("joi");

const categoryCreateSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  description: Joi.string().min(5).max(200).optional(),
});

const categoryUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(50),
  description: Joi.string().min(5).max(200),
});

module.exports = {
  categoryCreateSchema,
  categoryUpdateSchema,
};
