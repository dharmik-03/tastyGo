import Coupon from "../model/coupon.model.js";
import httpError from "../middlewares/httpError.js";

const getActiveCoupons = async function (req, res, next) {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      expiresAt: { $gt: new Date() },
    })
      .select("code description discountType discountValue minOrderAmount maxDiscount expiresAt")
      .sort({ discountValue: -1 })
      .lean();

    res.status(200).json({ success: true, coupons });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const validateCoupon = async function (req, res, next) {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return next(new httpError("Coupon code is required", 400));
    }

    const coupon = await Coupon.findOne({
      code: String(code).trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return next(new httpError("Invalid coupon code", 404));
    }

    if (new Date(coupon.expiresAt) < new Date()) {
      return next(new httpError("This coupon has expired", 400));
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return next(new httpError("Coupon usage limit reached", 400));
    }

    const orderSubtotal = Number(subtotal) || 0;
    if (orderSubtotal < coupon.minOrderAmount) {
      return next(
        new httpError(
          `Minimum order amount of ₹${coupon.minOrderAmount} required`,
          400
        )
      );
    }

    let discountAmount = 0;
    if (coupon.discountType === "percentage") {
      discountAmount = Math.round((orderSubtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscount) {
        discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      }
    } else {
      discountAmount = Math.min(orderSubtotal, coupon.discountValue);
    }

    res.status(200).json({
      success: true,
      message: "Coupon applied!",
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount,
      },
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getAllCoupons = async function (req, res, next) {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, coupons });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const createCoupon = async function (req, res, next) {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      expiresAt,
      usageLimit,
      isActive,
    } = req.body;

    if (!code || !discountValue || !expiresAt) {
      return next(
        new httpError("Code, discount value, and expiry date are required", 400)
      );
    }

    const existing = await Coupon.findOne({ code: code.trim().toUpperCase() });
    if (existing) {
      return next(new httpError("Coupon code already exists", 400));
    }

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      description: description || "",
      discountType: discountType || "percentage",
      discountValue: Number(discountValue),
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      expiresAt: new Date(expiresAt),
      usageLimit: Number(usageLimit) || 100,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      coupon,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const updateCoupon = async function (req, res, next) {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return next(new httpError("Coupon not found", 404));
    }

    const fields = [
      "code",
      "description",
      "discountType",
      "discountValue",
      "minOrderAmount",
      "maxDiscount",
      "expiresAt",
      "usageLimit",
      "isActive",
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        coupon[f] = req.body[f];
      }
    });

    await coupon.save();
    res.status(200).json({
      success: true,
      message: "Coupon updated successfully",
      coupon,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const deleteCoupon = async function (req, res, next) {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return next(new httpError("Coupon not found", 404));
    }
    res.status(200).json({ success: true, message: "Coupon deleted successfully" });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  getActiveCoupons,
  validateCoupon,
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
