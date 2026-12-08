const Category = require("../model/Category");
const { ApiResponse } = require("../utils/ApiResponse");
const { ApiError } = require("../utils/ApiError");

const toSlug = (name = "") =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res
      .status(200)
      .json(
        new ApiResponse(200, { categories: categories || [] }, "Categories fetched")
      );
  } catch (err) {
    return res.status(500).json(new ApiError(500, err.message));
  }
};

const createCategory = async (req, res) => {
  const { name, description, color } = req.body;
  if (!name?.trim()) {
    return res
      .status(400)
      .json(new ApiError(400, "Category name is required"));
  }

  const cleanName = name.trim();
  const slug = toSlug(cleanName);

  try {
    const existing = await Category.findOne({
      $or: [{ slug }, { name: new RegExp(`^${cleanName}$`, "i") }],
    });
    if (existing) {
      return res
        .status(400)
        .json(new ApiError(400, "Category already exists"));
    }

    const category = await Category.create({
      name: cleanName,
      slug,
      description: description?.trim() || "",
      color: color?.trim() || "#0f766e",
    });

    return res
      .status(201)
      .json(new ApiResponse(201, { category }, "Category created successfully"));
  } catch (err) {
    return res.status(500).json(new ApiError(500, err.message));
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json(new ApiError(404, "Category not found"));
    }
    return res
      .status(200)
      .json(new ApiResponse(200, null, "Category deleted successfully"));
  } catch (err) {
    return res.status(500).json(new ApiError(500, err.message));
  }
};

module.exports = { getAllCategories, createCategory, deleteCategory };
