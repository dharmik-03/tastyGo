import express from "express";
import userController from "../controller/user.Controller.js";
import validate from "../middlewares/validate.js";
import { register, updateUserSchema } from "../validation/UserSchema.js";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import { profilePic } from "../middlewares/upload.js";
import { authLimiter } from "../middlewares/rateLimit.js";

const router = express.Router();

router.post(
  "/add",
  profilePic.single("image"),
  validate(register),
  userController.addUser
);
router.get("/GetAll", auth, checkRole("admin"), userController.getAll);

router.post("/login", authLimiter, userController.login);
router.post("/authLogin", auth, userController.authLogin);
router.get("/me", auth, userController.getProfile);

router.post("/logout", auth, userController.logout);
router.post("/logoutAll", auth, userController.logoutAll);
router.delete("/delete", auth, userController.deleteUser);
router.patch(
  "/update",
  auth,
  profilePic.single("image"),
  validate(updateUserSchema),
  userController.update
);

router.patch("/change-password", auth, userController.changePassword);
router.post("/forgot-password", authLimiter, userController.forgotPassword);
router.post("/reset-password", authLimiter, userController.resetPassword);

// Address management
router.get("/addresses", auth, userController.getAddresses);
router.post("/addresses", auth, userController.addAddress);
router.patch("/addresses/:addressId", auth, userController.updateAddress);
router.delete("/addresses/:addressId", auth, userController.deleteAddress);

// Wishlist
router.get("/wishlist", auth, userController.getWishlist);
router.post("/wishlist/toggle/:foodId", auth, userController.toggleWishlist);

export default router;
