const Joi = require("joi");


const lectureSchema = Joi.object({
  title: Joi.string().min(1).max(100).required(),
  videoUrl: Joi.string().allow('').optional(), // can be empty initially
  duration: Joi.string().required(),
  isPreview: Joi.boolean().default(false),
});

const sectionSchema = Joi.object({
  sectionTitle: Joi.string().min(1).max(100).required(),
  lectures: Joi.array().items(lectureSchema).min(1).required(),
});

const courseCreateSchema = Joi.object({
  title: Joi.string().min(3).max(100).required(),
  description: Joi.string().min(10).max(1000).required(),
  category: Joi.string().required(),
  price: Joi.number().min(0).required(),
  thumbnail: Joi.string().optional(), // file upload handled by multer
  // instructor is set in controller, not required from client
  sections: Joi.array().items(sectionSchema).min(1).required(),
  status: Joi.string().valid("draft", "published").default("draft"),
});

const courseUpdateSchema = Joi.object({
  title: Joi.string().min(3).max(100),
  description: Joi.string().min(10).max(1000),
  category: Joi.string(),
  price: Joi.number().min(0),
  thumbnail: Joi.string().optional(),
  // instructor is set in controller, not required from client
  sections: Joi.array().items(sectionSchema),
  status: Joi.string().valid("draft", "published"),
});

const rateCourseSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).required(),
  review: Joi.string().max(1000).optional()
});

module.exports = {
  courseCreateSchema,
  courseUpdateSchema,
  rateCourseSchema
};
