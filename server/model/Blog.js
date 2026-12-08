const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const blogSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  summary: {
    type: String,
    trim: true,
    default: "",
  },
  desc: {
    type: String,
    required: true,
  },
  img: {
    type: String,
    default: "",
  },
  category: {
    type: String,
    trim: true,
    default: "General",
  },
  categoryId: {
    type: mongoose.Types.ObjectId,
    ref: "Category",
    default: null,
  },
  tags: {
    type: [String],
    default: [],
  },
  readTime: {
    type: String,
    trim: true,
    default: "",
  },
  status: {
    type: String,
    enum: ["published", "draft"],
    default: "published",
  },
  likes: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  user: {
    type: mongoose.Types.ObjectId,
    ref: "User",
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Blog", blogSchema);
