import User from "../model/user.model.js";
import providerModel from "../model/provider.model.js";
import Notification from "../model/notification.model.js";
import cloudinary from "../config/cloudinary.js";
import httpError from "../middlewares/httpError.js";

const registerAsProvider = async function (req, res, next) {
  try {
    const targetUser = req.user._id;
    const user = await User.findById(targetUser);

    const existingProvider = await providerModel.findOne({
      Providername: req.user._id,
    });

    if (existingProvider) {
      return next(new httpError("Already registered as provider", 400));
    }

    const { restaurants, AccNumber } = req.body;

    const newProvider = await providerModel.create({
      Providername: req.user._id,
      restaurants,
      AccNumber,
      documents: req.files?.map((file) => file.path) || [],
      cloudinary_Id: req.files?.map((file) => file.filename) || [],
      isVerified: false,
      status: "pending",
    });

    user.Role = "provider";
    await user.save();

    res.status(201).json({
      success: true,
      message: "provider account registered wait for admin approval",
      newProvider,
      user,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getMyProvider = async function (req, res, next) {
  try {
    const provider = await providerModel
      .findOne({ Providername: req.user._id })
      .populate("restaurants");

    res.status(200).json({
      success: true,
      provider,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getAllProviders = async function (req, res, next) {
  try {
    const providers = await providerModel
      .find()
      .populate("Providername", "name email Role MobileNumber isVerified")
      .populate("restaurants", "RestaurantName City State Image isOpen")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: providers.length,
      providers,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const verifyProvider = async function (req, res, next) {
  try {
    const { status, rejectionReason } = req.body;
    const provider = await providerModel.findById(req.params.id);

    if (!provider) {
      return next(new httpError("Provider not found", 404));
    }

    const isApproved = status === "approved" || status === true;
    provider.isVerified = isApproved;
    provider.status = isApproved ? "approved" : "rejected";
    provider.rejectionReason = isApproved ? "" : rejectionReason || "Rejected by admin";
    await provider.save();

    if (provider.Providername) {
      await User.findByIdAndUpdate(provider.Providername, {
        isVerified: isApproved,
      });

      await Notification.create({
        user: provider.Providername,
        title: isApproved ? "Provider Application Approved!" : "Provider Application Update",
        message: isApproved
          ? "Congratulations! Your TastyGo restaurant partner account is now verified."
          : `Your provider application was rejected: ${provider.rejectionReason}`,
        type: "provider",
        link: "/restaurant-dashboard",
      }).catch(() => {});
    }

    res.status(200).json({
      success: true,
      message: `Provider ${provider.status} successfully`,
      provider,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const deleteProvider = async function (req, res, next) {
  try {
    const provider = await providerModel.findById(req.params.id);
    if (!provider) {
      return next(new httpError("Provider application not found", 404));
    }

    for (const cid of provider.cloudinary_Id || []) {
      if (cid) await cloudinary.uploader.destroy(cid).catch(() => {});
    }

    if (provider.Providername) {
      await User.findByIdAndUpdate(provider.Providername, {
        isVerified: false,
      }).catch(() => {});
    }

    await provider.deleteOne();

    res.status(200).json({
      success: true,
      message: "Provider application deleted successfully",
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  registerAsProvider,
  getMyProvider,
  getAllProviders,
  verifyProvider,
  deleteProvider,
};
