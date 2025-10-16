
const Category = require("../../models/Category");
const slugify = require("slugify");

class CategoryController {
  // Create Category
  async createCategory(req, res, next) {
    try {
      const { name, description, status } = req.body;
      // Validate file upload
      if (!req.file) {
        return res.status(400).json({ message: "Category image is required" });
      }
      const slug = slugify(name, { lower: true, strict: true });
      const existing = await Category.findOne({ slug });
      if (existing) {
        return res.status(400).json({ message: "Category already exists" });
      }
      const categoryImage = `/uploads/categories/${req.file.filename}`;
      const category = new Category({ name, slug, description, status, categoryImage });
      await category.save();
      res.status(201).json({ message: "Category created successfully", category });
    } catch (error) {
      next(error);
    }
  }

  // Get All Categories
  async getCategories(req, res, next) {
    try {
      const categories = await Category.find().sort({ createdAt: -1 });
      res.json(categories);
    } catch (error) {
      next(error);
    }
  }

  // Get Single Category by Slug
  async getCategoryBySlug(req, res, next) {
    try {
      const category = await Category.findOne({ slug: req.params.slug });
      if (!category) return res.status(404).json({ message: "Category not found" });
      res.json(category);
    } catch (error) {
      next(error);
    }
  }

  // Update Category
  async updateCategory(req, res, next) {
    try {
      const { name, description, status } = req.body;
      const slug = name ? slugify(name, { lower: true, strict: true }) : undefined;
      let updateFields = { name, description, status, slug };
      // If a new image is uploaded, delete old image and update categoryImage
      if (req.file && req.file.filename) {
        const category = await Category.findOne({ slug: req.params.slug });
        if (category && category.categoryImage) {
          const path = require('path');
          const fs = require('fs');
          const oldImagePath = path.join(__dirname, '../../..', category.categoryImage);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
        updateFields.categoryImage = `/uploads/categories/${req.file.filename}`;
      }
      const updatedCategory = await Category.findOneAndUpdate(
        { slug: req.params.slug },
        updateFields,
        { new: true }
      );
      if (!updatedCategory) {
        return res.status(404).json({ message: "Category not found" });
      }
      res.json({ message: "Category updated successfully", category: updatedCategory });
    } catch (error) {
      next(error);
    }
  }

  // Delete Category
  async deleteCategory(req, res, next) {
    try {
      const category = await Category.findOne({ slug: req.params.slug });
      if (!category) return res.status(404).json({ message: "Category not found" });
      // Delete the image file if it exists
      if (category.categoryImage) {
        const path = require('path');
        const fs = require('fs');
        const imagePath = path.join(__dirname, '../../..', category.categoryImage);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }
      await Category.findOneAndDelete({ slug: req.params.slug });
      res.json({ message: "Category deleted successfully" });
    } catch (error) {
      next(error);
    }
  }

  // Get Courses by Category Slug
  async getCoursesByCategorySlug(req, res, next) {
    try {
      const category = await Category.findOne({ slug: req.params.slug });
      if (!category) return res.status(404).json({ message: "Category not found" });
      const Course = require("../../models/Course");
      const courses = await Course.find({ category: category._id })
        .populate("category")
        .populate("instructor")
        .populate("enrolledStudents");
      res.json(courses);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CategoryController();
