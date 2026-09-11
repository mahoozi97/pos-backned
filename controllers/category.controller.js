const createHttpError = require("http-errors");
const Category = require("../models/Category");
const Item = require("../models/Item");

const addCategory = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      const error = createHttpError(400, "Enter the category name!");
      return next(error);
    }

    const newCategory = await Category.create({ name });

    if (!newCategory) {
      const error = createHttpError(400, "Failed to add category!");
      return next(error);
    }

    res
      .status(201)
      .json({ success: true, message: "Category created!", data: newCategory });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();

    if (!categories) {
      const error = createHttpError(404, "Categories not found!");
      return next(error);
    }

    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const { name } = req.body;

    if (!categoryId) {
      const error = createHttpError(400, "Category ID required!");
      return next(error);
    }

    const updatedCategory = await Category.findByIdAndUpdate(categoryId, {
      name,
    });

    if (!updatedCategory) {
      const error = createHttpError(400, "Category not found!");
      return next(error);
    }

    res.status(200).json({
      success: true,
      message: "Category updated!",
      data: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
      const error = createHttpError(400, "Category ID required!");
      return next(error);
    }

    const foundCategoryItems = await Item.deleteMany({ category: categoryId });

    if (!foundCategoryItems) {
      const error = createHttpError(
        400,
        "Items under this category not found!",
      );
      return next(error);
    }

    const deletedCategory = await Category.findByIdAndDelete(categoryId);

    if (!deletedCategory) {
      const error = createHttpError(400, "Category not found!");
      return next(error);
    }

    res.status(200).json({
      success: true,
      message: "Category deleted!",
      data: deletedCategory,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { addCategory, getCategories, updateCategory, deleteCategory };
