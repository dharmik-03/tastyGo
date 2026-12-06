import crypto from "crypto";
import bcrypt from "bcryptjs";
import httpError from "../middlewares/httpError.js";
import User from "../model/user.model.js";
import Food from "../model/FoodModel.js";
import Notification from "../model/notification.model.js";
import Setting from "../model/setting.model.js";
import providerModel from "../model/provider.model.js";
import cloudinary from "../config/cloudinary.js";
import sendMail from "../utils/sendMail.js";
import welcomeEmail from "../templates/emailtemplate.js";
import loginEmail from "../templates/loginEmail.js";

const addUser = async function (req, res, next) {
  try {
    const settings = await Setting.findOne({ key: "global" });
    if (settings && settings.allowNewRegistrations === false) {
      return next(new httpError("New registrations are currently paused by admin", 403));
    }

    const { name, email, password, address, MobileNumber, Role } = req.body;
    const normalizedEmail = String(email).trim().toLowerCase();

    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return next(new httpError("An account with this email already exists", 400));
    }

    const existingMobile = await User.findOne({ MobileNumber });
    if (existingMobile) {
      return next(new httpError("An account with this mobile number already exists", 400));
    }

    const newUser = {
      name,
      email: normalizedEmail,
      password,
      address,
      savedAddresses: [
        {
          label: "Home",
          street: address,
          phone: MobileNumber,
          isDefault: true,
        },
      ],
      MobileNumber,
      Role: Role === "provider" ? "provider" : "user",
      image: req.file?.path || "",
      cloudinary_id: req.file?.filename || "",
    };

    const SaveToNewuser = new User(newUser);
    await SaveToNewuser.save();

    const token = await SaveToNewuser.generateAuthToken();

    await Notification.create({
      user: SaveToNewuser._id,
      title: "Welcome to TastyGo!",
      message: "Your account is ready. Explore top restaurants and order your favorite meals.",
      type: "system",
      link: "/",
    }).catch(() => {});

    sendMail({
      to: newUser.email,
      subject: "Welcome to TastyGo!",
      html: welcomeEmail(newUser.name),
    });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: SaveToNewuser,
      token,
    });
  } catch (error) {
    next(new httpError(error.message, error.statusCode || 400));
  }
};

const getAll = async function (req, res, next) {
  try {
    const findUser = await User.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: findUser.length ? "user data found" : "No users found",
      date: findUser,
      users: findUser,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const login = async function (req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new httpError("Email and password are required", 400));
    }

    const user = await User.findByCredentials(email, password);
    const token = await user.generateAuthToken();

    sendMail({
      to: user.email,
      subject: "TastyGo Login Alert",
      html: loginEmail(user.name),
    });

    res.status(200).json({
      success: true,
      message: "user login succesfully",
      user,
      token,
    });
  } catch (error) {
    next(new httpError(error.message, error.statusCode || 401));
  }
};

const authLogin = async function (req, res, next) {
  try {
    const user = req.user;
    if (!user) {
      return next(new httpError("Invalid token", 401));
    }

    res.status(200).json({
      success: true,
      message: "authLogin Successfully",
      user,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getProfile = async function (req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate("restaurants");
    if (!user) {
      return next(new httpError("User not found", 404));
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const logout = async function (req, res, next) {
  try {
    const user = req.user;
    user.tokens = user.tokens.filter((t) => t.token !== req.token);
    await user.save();

    res.status(200).json({ success: true, message: "user logout successfull" });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const logoutAll = async function (req, res, next) {
  try {
    const user = req.user;
    user.tokens = [];
    await user.save();

    res.status(200).json({
      success: true,
      message: "All device logout successfully",
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const update = async function (req, res, next) {
  try {
    const targetedUser = req.params.id || req.user._id;
    const user = await User.findById(targetedUser);

    if (!user) {
      return next(new httpError("User not found", 404));
    }

    const updates = Object.keys(req.body || {});
    let allowedField = ["name", "address", "image", "MobileNumber", "password"];

    if (req.user.Role === "admin") {
      allowedField = [...allowedField, "isVerified", "isBlocked", "Role"];
    }

    const isValid = updates.every((f) => allowedField.includes(f));
    if (!isValid) {
      return next(new httpError("Only allowed fields can be updated", 400));
    }

    if (updates.length === 0 && !req.file) {
      return next(new httpError("Please provide fields or image to update", 400));
    }

    updates.forEach((field) => {
      user[field] = req.body[field];
    });

    if (req.file) {
      if (user.cloudinary_id) {
        await cloudinary.uploader.destroy(user.cloudinary_id).catch(() => {});
      }
      user.image = req.file.path;
      user.cloudinary_id = req.file.filename;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "user updated successfully",
      Data: user,
      user,
    });
  } catch (error) {
    next(new httpError(error.message, error.statusCode || 400));
  }
};

const changePassword = async function (req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return next(new httpError("Current password and new password are required", 400));
    }
    if (newPassword.length < 6) {
      return next(new httpError("New password must be at least 6 characters", 400));
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return next(new httpError("Current password is incorrect", 400));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const forgotPassword = async function (req, res, next) {
  try {
    const { email } = req.body;
    if (!email) {
      return next(new httpError("Email is required", 400));
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return next(new httpError("No user found with this email address", 404));
    }

    // Generate 6-digit OTP
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    user.resetPasswordToken = hashedOtp;
    user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
        <h2 style="color: #ff5a36; margin-top: 0;">TastyGo Password Reset</h2>
        <p>Hi ${user.name},</p>
        <p>Use the 6-digit code below to reset your password. This code expires in 15 minutes.</p>
        <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 16px; background: #fff5f2; color: #ff5a36; text-align: center; border-radius: 8px; margin: 16px 0;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 13px;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `;

    await sendMail({
      to: user.email,
      subject: "TastyGo Password Reset Code",
      html,
    });

    res.status(200).json({
      success: true,
      message: "Password reset code sent to your email",
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const resetPassword = async function (req, res, next) {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return next(new httpError("Email, reset code, and new password are required", 400));
    }
    if (newPassword.length < 6) {
      return next(new httpError("Password must be at least 6 characters", 400));
    }

    const hashedOtp = crypto.createHash("sha256").update(String(otp).trim()).digest("hex");
    const user = await User.findOne({
      email: String(email).trim().toLowerCase(),
      resetPasswordToken: hashedOtp,
      resetPasswordExpire: { $gt: new Date() },
    });

    if (!user) {
      return next(new httpError("Invalid or expired reset code", 400));
    }

    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    user.tokens = [];
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login with your new password.",
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const deleteUser = async function (req, res, next) {
  try {
    const targetUser = req.params.id || req.user._id;
    const user = await User.findById(targetUser);

    if (!user) {
      return next(new httpError("User not found", 404));
    }

    if (user.cloudinary_id) {
      await cloudinary.uploader.destroy(user.cloudinary_id).catch(() => {});
    }

    await providerModel.deleteMany({ Providername: user._id }).catch(() => {});
    await user.deleteOne();

    res.status(200).json({ success: true, message: "user delete successfully" });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

// Address management
const getAddresses = async function (req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({
      success: true,
      addresses: user.savedAddresses || [],
      primaryAddress: user.address,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const addAddress = async function (req, res, next) {
  try {
    const { label, street, city, state, pincode, phone, isDefault } = req.body;
    if (!street || street.trim().length < 5) {
      return next(new httpError("Street address must be at least 5 characters", 400));
    }

    const user = await User.findById(req.user._id);
    if (isDefault) {
      user.savedAddresses.forEach((addr) => {
        addr.isDefault = false;
      });
      user.address = [street, city, state, pincode].filter(Boolean).join(", ");
    }

    user.savedAddresses.push({
      label: label || "Home",
      street: street.trim(),
      city: city || "",
      state: state || "",
      pincode: pincode || "",
      phone: phone || user.MobileNumber,
      isDefault: Boolean(isDefault) || user.savedAddresses.length === 0,
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "Address saved",
      addresses: user.savedAddresses,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const updateAddress = async function (req, res, next) {
  try {
    const { addressId } = req.params;
    const { label, street, city, state, pincode, phone, isDefault } = req.body;
    const user = await User.findById(req.user._id);

    const addr = user.savedAddresses.id(addressId);
    if (!addr) {
      return next(new httpError("Address not found", 404));
    }

    if (isDefault) {
      user.savedAddresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    if (label !== undefined) addr.label = label;
    if (street !== undefined) addr.street = street;
    if (city !== undefined) addr.city = city;
    if (state !== undefined) addr.state = state;
    if (pincode !== undefined) addr.pincode = pincode;
    if (phone !== undefined) addr.phone = phone;
    if (isDefault !== undefined) addr.isDefault = Boolean(isDefault);

    if (addr.isDefault) {
      user.address = [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(", ");
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Address updated",
      addresses: user.savedAddresses,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const deleteAddress = async function (req, res, next) {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    const addr = user.savedAddresses.id(addressId);
    if (!addr) {
      return next(new httpError("Address not found", 404));
    }

    addr.deleteOne();
    await user.save();

    res.status(200).json({
      success: true,
      message: "Address deleted",
      addresses: user.savedAddresses,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

// Wishlist
const getWishlist = async function (req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "wishlist",
      populate: [
        { path: "restaurantName", select: "RestaurantName City isOpen deliveryTime" },
        { path: "category", select: "name" },
      ],
    });

    res.status(200).json({
      success: true,
      wishlist: (user.wishlist || []).filter(Boolean),
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const toggleWishlist = async function (req, res, next) {
  try {
    const { foodId } = req.params;
    const foodItem = await Food.findById(foodId);
    if (!foodItem) {
      return next(new httpError("Food item not found", 404));
    }

    const user = await User.findById(req.user._id);
    const existsIndex = user.wishlist.findIndex((id) => id.toString() === foodId);

    let added = false;
    if (existsIndex > -1) {
      user.wishlist.splice(existsIndex, 1);
    } else {
      user.wishlist.push(foodId);
      added = true;
    }

    await user.save();

    res.status(200).json({
      success: true,
      added,
      message: added ? "Added to wishlist" : "Removed from wishlist",
      wishlist: user.wishlist,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  addUser,
  getAll,
  login,
  deleteUser,
  authLogin,
  getProfile,
  logout,
  logoutAll,
  update,
  changePassword,
  forgotPassword,
  resetPassword,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getWishlist,
  toggleWishlist,
};
