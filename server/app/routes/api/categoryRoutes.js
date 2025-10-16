const express = require("express");
const router = express.Router();
const { authenticate, authorize } = require("../../middlewares/auth");
const validate = require("../../middlewares/validate");
const { categoryCreateSchema, categoryUpdateSchema } = require("../../validations/categoryValidation");
const CategoryController = require("../../controllers/api/CategoryController");
const uploadCategoryImage = require("../../middlewares/uploadCategoryImage");

// ✅ Only admin can create/update/delete
router.post(
	"/create-category",
	authenticate,
	authorize("manage_categories"),
	uploadCategoryImage.single("categoryImage"),
	validate(categoryCreateSchema),
	CategoryController.createCategory
);
router.put(
	"/update-category/:slug",
	authenticate,
	authorize("manage_categories"),
	uploadCategoryImage.single("categoryImage"),
	validate(categoryUpdateSchema),
	CategoryController.updateCategory
);
router.delete("/delete-category/:slug", authenticate, authorize("manage_categories"), CategoryController.deleteCategory);

// ✅ Public routes
router.get("/all-categories", CategoryController.getCategories);
router.get("/details/:slug", CategoryController.getCategoryBySlug);

// Get courses by category slug
router.get("/courses/:slug", CategoryController.getCoursesByCategorySlug);

module.exports = router;
