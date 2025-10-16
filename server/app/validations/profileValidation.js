const Joi = require("joi");

const profileUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(50)
});

module.exports = {
  profileUpdateSchema,
};
