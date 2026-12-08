const express = require("express");
const {
  getAllBlogs,
  addBlog,
  updateBlog,
  toggleLikeBlog,
  getById,
  deleteBlog,
  getByUserId,
} = require("../controller/blog-controller");

const blogRouter = express.Router();

blogRouter.get("/", getAllBlogs);
blogRouter.post("/add", addBlog);
blogRouter.put("/update/:id", updateBlog);
blogRouter.post("/:id/like", toggleLikeBlog);
blogRouter.get("/:id", getById);
blogRouter.delete("/:id", deleteBlog);
blogRouter.get("/user/:id", getByUserId);

module.exports = blogRouter;
