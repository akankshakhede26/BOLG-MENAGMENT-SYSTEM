const express = require("express");
const {
  getAllUser,
  getUserById,
  updateUser,
  toggleSaveBlog,
  signUp,
  logIn,
} = require("../controller/user-contoller");
const userRouter = express.Router();

userRouter.get("/", getAllUser);
userRouter.get("/:id", getUserById);
userRouter.put("/:id", updateUser);
userRouter.post("/:id/save/:blogId", toggleSaveBlog);
userRouter.post("/signup", signUp);
userRouter.post("/login", logIn);

module.exports = userRouter;
