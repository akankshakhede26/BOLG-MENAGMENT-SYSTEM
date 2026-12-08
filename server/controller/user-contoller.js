const User = require("../model/User");
const bcrypt = require("bcryptjs");
const { ApiResponse } = require("../utils/ApiResponse");
const { ApiError } = require("../utils/ApiError");

const sanitizeUser = (userDoc) => {
  if (!userDoc) return null;
  const obj = typeof userDoc.toObject === "function" ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  if (!obj.role) obj.role = "reader";
  if (!Array.isArray(obj.savedBlogs)) obj.savedBlogs = [];
  return obj;
};

const normalizeRole = (role) => (role === "writer" ? "writer" : "reader");

const getAllUser = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    if (!users || users.length === 0) {
      return res.status(404).json(new ApiError(404, "Users not found"));
    }
    return res
      .status(200)
      .json(new ApiResponse(200, { users }, "Users fetched successfully"));
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json(new ApiError(500, "Server error while fetching users"));
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate({
        path: "savedBlogs",
        select: "title summary img category categoryId readTime date user",
        populate: [
          { path: "user", select: "name avatar username role" },
          { path: "categoryId", select: "name slug color" },
        ],
      });
    if (!user) {
      return res.status(404).json(new ApiError(404, "User not found"));
    }
    return res
      .status(200)
      .json(new ApiResponse(200, { user: sanitizeUser(user) }, "User fetched successfully"));
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json(new ApiError(500, "Server error while fetching user"));
  }
};

const updateUser = async (req, res) => {
  const { name, username, bio, avatar, location, website, role } = req.body;

  if (name !== undefined && !name.trim()) {
    return res.status(400).json(new ApiError(400, "Name cannot be empty"));
  }

  const updateFields = {};
  if (name !== undefined) updateFields.name = name.trim();
  if (username !== undefined) updateFields.username = username.trim();
  if (bio !== undefined) updateFields.bio = bio.trim();
  if (avatar !== undefined) updateFields.avatar = avatar.trim();
  if (location !== undefined) updateFields.location = location.trim();
  if (website !== undefined) updateFields.website = website.trim();
  if (role !== undefined) updateFields.role = normalizeRole(role);

  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    )
      .select("-password")
      .populate({
        path: "savedBlogs",
        select: "title summary img category categoryId readTime date user",
        populate: [
          { path: "user", select: "name avatar username role" },
          { path: "categoryId", select: "name slug color" },
        ],
      });

    if (!user) {
      return res.status(404).json(new ApiError(404, "User not found"));
    }

    return res
      .status(200)
      .json(new ApiResponse(200, { user: sanitizeUser(user) }, "Profile updated successfully"));
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json(new ApiError(500, "Server error while updating profile"));
  }
};

const toggleSaveBlog = async (req, res) => {
  const { id, blogId } = req.params;
  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json(new ApiError(404, "User not found"));
    }

    if (!Array.isArray(user.savedBlogs)) {
      user.savedBlogs = [];
    }

    const exists = user.savedBlogs.some((b) => b.toString() === blogId);
    if (exists) {
      user.savedBlogs.pull(blogId);
    } else {
      user.savedBlogs.push(blogId);
    }

    await user.save();

    return res.status(200).json(
      new ApiResponse(
        200,
        { savedBlogs: user.savedBlogs, saved: !exists },
        exists ? "Removed from saved blogs" : "Blog saved"
      )
    );
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json(new ApiError(500, "Server error while updating saved blogs"));
  }
};

const signUp = async (req, res) => {
  const { name, email, password, role, username, bio, avatar, location, website } =
    req.body;

  if (!name?.trim() || !email?.trim() || !password) {
    return res
      .status(400)
      .json(new ApiError(400, "Name, email, and password are required"));
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json(new ApiError(400, "Password must be at least 6 characters"));
  }

  try {
    const existingUser = await User.findOne({ email: email.trim() });
    if (existingUser) {
      return res.status(400).json(new ApiError(400, "User already exists"));
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = new User({
      name: name.trim(),
      email: email.trim(),
      password: hashedPassword,
      role: normalizeRole(role),
      username: username?.trim() || "",
      bio: bio?.trim() || "",
      avatar: avatar?.trim() || "",
      location: location?.trim() || "",
      website: website?.trim() || "",
      blogs: [],
      savedBlogs: [],
    });

    await user.save();
    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          { user: sanitizeUser(user) },
          "User registered successfully"
        )
      );
  } catch (e) {
    console.error(e);
    return res
      .status(500)
      .json(new ApiError(500, "Server error while signing up"));
  }
};

const logIn = async (req, res) => {
  const { email, password } = req.body;

  if (!email?.trim() || !password) {
    return res
      .status(400)
      .json(new ApiError(400, "Email and password are required"));
  }

  try {
    const existingUser = await User.findOne({ email: email.trim() });
    if (!existingUser) {
      return res.status(404).json(new ApiError(404, "User not found"));
    }

    const isPasswordCorrect = bcrypt.compareSync(
      password,
      existingUser.password
    );
    if (!isPasswordCorrect) {
      return res.status(400).json(new ApiError(400, "Incorrect Password"));
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { user: sanitizeUser(existingUser) },
          "Login successful"
        )
      );
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json(new ApiError(500, "Server error while logging in"));
  }
};

module.exports = {
  getAllUser,
  getUserById,
  updateUser,
  toggleSaveBlog,
  signUp,
  logIn,
};
