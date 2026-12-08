const express = require("express");
const {
  getAllCategories,
  createCategory,
  deleteCategory,
} = require("../controller/category-controller");

const categoryRouter = express.Router();

categoryRouter.get("/", getAllCategories);
categoryRouter.post("/", createCategory);
categoryRouter.delete("/:id", deleteCategory);

module.exports = categoryRouter;
