const mongoose = require("mongoose");
const Blog = require("../model/Blog");
const User = require("../model/User");
const Category = require("../model/Category");
const { ApiResponse } = require("../utils/ApiResponse");
const { ApiError } = require("../utils/ApiError");

const escapeRegex = (val = "") =>
  String(val).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeTags = (tags) => {
  if (Array.isArray(tags)) {
    return tags.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
};

const estimateReadTime = (text = "") => {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
};

const resolveCategory = async (categoryInput, categoryIdInput) => {
  if (categoryIdInput && mongoose.Types.ObjectId.isValid(categoryIdInput)) {
    const byId = await Category.findById(categoryIdInput);
    if (byId) {
      return { category: byId.name, categoryId: byId._id };
    }
  }

  const raw = typeof categoryInput === "string" ? categoryInput.trim() : "";
  if (!raw) {
    const defaultCat = await Category.findOne({ slug: "general" });
    return {
      category: defaultCat ? defaultCat.name : "General",
      categoryId: defaultCat ? defaultCat._id : null,
    };
  }

  const matched = await Category.findOne({
    $or: [
      { slug: raw.toLowerCase() },
      { name: new RegExp(`^${escapeRegex(raw)}$`, "i") },
    ],
  });

  if (matched) {
    return { category: matched.name, categoryId: matched._id };
  }

  return { category: raw, categoryId: null };
};

const getAllBlogs = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const sortParam = String(req.query.sort || "newest").toLowerCase();

    const filter = { status: { $ne: "draft" } };

    if (req.query.category && req.query.category !== "All") {
      const cat = String(req.query.category).trim();
      filter.category = new RegExp(`^${escapeRegex(cat)}$`, "i");
    }

    if (req.query.author && mongoose.Types.ObjectId.isValid(req.query.author)) {
      filter.user = req.query.author;
    }

    if (req.query.savedBy && mongoose.Types.ObjectId.isValid(req.query.savedBy)) {
      const savedUser = await User.findById(req.query.savedBy).select("savedBlogs");
      const savedIds = savedUser?.savedBlogs || [];
      filter._id = { $in: savedIds };
    }

    if (req.query.search && String(req.query.search).trim()) {
      const q = escapeRegex(String(req.query.search).trim());
      const regex = new RegExp(q, "i");
      const matchingUsers = await User.find({ name: regex }).select("_id");
      const userIds = matchingUsers.map((u) => u._id);
      filter.$or = [
        { title: regex },
        { summary: regex },
        { desc: regex },
        { category: regex },
        { tags: regex },
        ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
      ];
    }

    const total = await Blog.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const skip = (safePage - 1) * limit;

    let blogs = [];
    if (sortParam === "popular") {
      const allMatched = await Blog.find(filter)
        .populate("user", "-password")
        .populate("categoryId", "name slug color")
        .sort({ date: -1 });
      allMatched.sort(
        (a, b) => (b.likes?.length || 0) - (a.likes?.length || 0)
      );
      blogs = allMatched.slice(skip, skip + limit);
    } else {
      const sortOption = sortParam === "oldest" ? { date: 1 } : { date: -1 };
      blogs = await Blog.find(filter)
        .populate("user", "-password")
        .populate("categoryId", "name slug color")
        .sort(sortOption)
        .skip(skip)
        .limit(limit);
    }

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          blogs: blogs || [],
          pagination: {
            total,
            page: safePage,
            limit,
            totalPages,
            hasNextPage: safePage < totalPages,
            hasPrevPage: safePage > 1,
          },
        },
        "Blogs found"
      )
    );
  } catch (e) {
    return res.status(500).json(new ApiError(500, e.message));
  }
};

const addBlog = async (req, res) => {
  const {
    title,
    summary,
    desc,
    description,
    img,
    category,
    categoryId,
    tags,
    readTime,
    status,
    user,
  } = req.body;
  const nextDesc = desc ?? description;
  const currentDate = new Date();

  if (!title?.trim() || !nextDesc?.trim()) {
    return res
      .status(400)
      .json(new ApiError(400, "Title and description are required"));
  }

  try {
    const existingUser = await User.findById(user);
    if (!existingUser) {
      return res.status(400).json(new ApiError(400, "Unauthorized"));
    }

    if (existingUser.role === "reader") {
      return res
        .status(403)
        .json(
          new ApiError(
            403,
            "Reader accounts cannot publish blogs. Switch your role to Writer in your profile."
          )
        );
    }

    const resolvedCat = await resolveCategory(category, categoryId);

    const blog = new Blog({
      title: title.trim(),
      summary: summary?.trim() || "",
      desc: nextDesc.trim(),
      img: img?.trim() || "",
      category: resolvedCat.category,
      categoryId: resolvedCat.categoryId,
      tags: normalizeTags(tags),
      readTime: readTime?.trim() || estimateReadTime(nextDesc),
      status: status === "draft" ? "draft" : "published",
      likes: [],
      user,
      date: currentDate,
    });

    const session = await mongoose.startSession();
    session.startTransaction();
    await blog.save({ session });
    existingUser.blogs.push(blog);
    await existingUser.save({ session });
    await session.commitTransaction();
    session.endSession();

    return res
      .status(201)
      .json(new ApiResponse(201, { blog }, "Blog created successfully"));
  } catch (e) {
    return res.status(500).json(new ApiError(500, e.message));
  }
};

const updateBlog = async (req, res) => {
  const blogId = req.params.id;
  const {
    title,
    summary,
    desc,
    description,
    img,
    category,
    categoryId,
    tags,
    readTime,
    status,
  } = req.body;
  const nextDesc = desc ?? description;

  const updateFields = {};
  if (title !== undefined) updateFields.title = title.trim();
  if (summary !== undefined) updateFields.summary = summary.trim();
  if (nextDesc !== undefined) updateFields.desc = nextDesc;
  if (typeof img === "string" && img.trim() !== "") updateFields.img = img.trim();
  if (tags !== undefined) updateFields.tags = normalizeTags(tags);
  if (readTime !== undefined) {
    updateFields.readTime =
      readTime.trim() || estimateReadTime(nextDesc || "");
  }
  if (status !== undefined) {
    updateFields.status = status === "draft" ? "draft" : "published";
  }

  try {
    if (category !== undefined || categoryId !== undefined) {
      const resolvedCat = await resolveCategory(category, categoryId);
      updateFields.category = resolvedCat.category;
      updateFields.categoryId = resolvedCat.categoryId;
    }

    const blog = await Blog.findByIdAndUpdate(blogId, updateFields, {
      new: true,
    })
      .populate("user", "-password")
      .populate("categoryId", "name slug color");
    if (!blog) {
      return res.status(404).json(new ApiError(404, "Blog not found"));
    }
    return res
      .status(200)
      .json(new ApiResponse(200, { blog }, "Blog updated successfully"));
  } catch (e) {
    return res.status(500).json(new ApiError(500, e.message));
  }
};

const toggleLikeBlog = async (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return res
      .status(400)
      .json(new ApiError(400, "Valid userId is required to like a blog"));
  }

  try {
    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json(new ApiError(404, "Blog not found"));
    }

    if (!Array.isArray(blog.likes)) {
      blog.likes = [];
    }

    const alreadyLiked = blog.likes.some((uid) => uid.toString() === userId);
    if (alreadyLiked) {
      blog.likes.pull(userId);
    } else {
      blog.likes.push(userId);
    }

    await blog.save();

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          blogId: blog._id,
          likes: blog.likes,
          likesCount: blog.likes.length,
          liked: !alreadyLiked,
        },
        alreadyLiked ? "Like removed" : "Blog liked"
      )
    );
  } catch (e) {
    return res.status(500).json(new ApiError(500, e.message));
  }
};

const getById = async (req, res) => {
  const id = req.params.id;
  try {
    const blog = await Blog.findById(id)
      .populate("user", "-password")
      .populate("categoryId", "name slug color");
    if (!blog) {
      return res.status(404).json(new ApiError(404, "Blog not found"));
    }
    return res
      .status(200)
      .json(new ApiResponse(200, { blog }, "Blog retrieved successfully"));
  } catch (e) {
    return res.status(500).json(new ApiError(500, e.message));
  }
};

const deleteBlog = async (req, res) => {
  const id = req.params.id;
  try {
    const blog = await Blog.findByIdAndDelete(id).populate("user");
    if (!blog) {
      return res.status(404).json(new ApiError(404, "Blog not found"));
    }

    const user = blog.user;
    if (user) {
      user.blogs.pull(blog);
      await user.save();
    }

    return res
      .status(200)
      .json(new ApiResponse(200, null, "Blog deleted successfully"));
  } catch (e) {
    return res.status(500).json(new ApiError(500, e.message));
  }
};

const getByUserId = async (req, res) => {
  const userId = req.params.id;
  try {
    const userBlogs = await User.findById(userId)
      .select("-password")
      .populate({
        path: "blogs",
        options: { sort: { date: -1 } },
        populate: { path: "categoryId", select: "name slug color" },
      });
    if (!userBlogs) {
      return res
        .status(404)
        .json(new ApiError(404, "No blog found for this user"));
    }
    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { user: userBlogs },
          "Blogs retrieved successfully"
        )
      );
  } catch (e) {
    return res.status(500).json(new ApiError(500, e.message));
  }
};

module.exports = {
  getAllBlogs,
  addBlog,
  updateBlog,
  toggleLikeBlog,
  getById,
  deleteBlog,
  getByUserId,
};
