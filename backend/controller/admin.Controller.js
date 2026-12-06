import User from "../model/user.model.js";
import restaurantModel from "../model/restaurant.model.js";
import Food from "../model/FoodModel.js";
import Order from "../model/order.Model.js";
import Category from "../model/categoryModel.js";
import Coupon from "../model/coupon.model.js";
import Payment from "../model/payment.model.js";
import Review from "../model/review.model.js";
import Setting from "../model/setting.model.js";
import httpError from "../middlewares/httpError.js";

const getAll = async function (req, res, next) {
  try {
    const { Role, isVerified, search } = req.query;

    const Query = {};
    if (Role && ["user", "provider", "admin"].includes(Role)) {
      Query.Role = Role;
    }
    if (isVerified !== undefined && isVerified !== "") {
      Query.isVerified = isVerified === "true";
    }
    if (search) {
      Query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { MobileNumber: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const users = await User.find(Query).sort({ createdAt: -1 });
    const total = users.length;

    res.status(200).json({
      success: true,
      message: users.length ? "user data found" : "No users found",
      total,
      users,
    });
  } catch (error) {
    return next(new httpError(error.message, 500));
  }
};

const getStats = async function (req, res, next) {
  try {
    const [
      totalUsers,
      totalProviders,
      totalRestaurants,
      totalFoods,
      totalCategories,
      totalCoupons,
      totalReviews,
      orders,
      payments,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments({ Role: "user" }),
      User.countDocuments({ Role: "provider" }),
      restaurantModel.countDocuments(),
      Food.countDocuments(),
      Category.countDocuments(),
      Coupon.countDocuments(),
      Review.countDocuments(),
      Order.find().populate("restaurant", "RestaurantName").lean(),
      Payment.find().lean(),
      Order.find()
        .populate("customerName", "name email")
        .populate("restaurant", "RestaurantName")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const nonCancelled = orders.filter((o) => o.orderStatus !== "cancelled");
    const delivered = orders.filter((o) => o.orderStatus === "delivered");

    const totalRevenue = nonCancelled.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const deliveredRevenue = delivered.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const paidPayments = payments
      .filter((p) => p.status === "paid")
      .reduce((s, p) => s + (p.amount || 0), 0);

    const statusBreakdown = {
      pending: 0,
      confirmed: 0,
      preparing: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
    };
    orders.forEach((o) => {
      if (statusBreakdown[o.orderStatus] !== undefined) {
        statusBreakdown[o.orderStatus] += 1;
      }
    });

    // Last 7 days revenue & orders timeline
    const timelineMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      timelineMap[key] = { date: key, revenue: 0, orders: 0 };
    }
    nonCancelled.forEach((o) => {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      if (timelineMap[key]) {
        timelineMap[key].orders += 1;
        timelineMap[key].revenue += o.totalAmount || 0;
      }
    });

    // Top restaurants by revenue
    const restMap = {};
    nonCancelled.forEach((o) => {
      const rId = o.restaurant?._id?.toString() || o.restaurant?.toString();
      const rName = o.restaurant?.RestaurantName || "Restaurant";
      if (!rId) return;
      if (!restMap[rId]) {
        restMap[rId] = { _id: rId, name: rName, orders: 0, revenue: 0 };
      }
      restMap[rId].orders += 1;
      restMap[rId].revenue += o.totalAmount || 0;
    });
    const topRestaurants = Object.values(restMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalProviders,
        totalRestaurants,
        totalFoods,
        totalCategories,
        totalCoupons,
        totalReviews,
        totalOrders: orders.length,
        totalRevenue,
        deliveredRevenue,
        paidPayments,
        statusBreakdown,
        timeline: Object.values(timelineMap),
        topRestaurants,
        recentOrders,
      },
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getReports = async function (req, res, next) {
  try {
    const orders = await Order.find()
      .populate("customerName", "name email")
      .populate("restaurant", "RestaurantName City")
      .sort({ createdAt: -1 })
      .lean();

    const monthlyMap = {};
    orders.forEach((o) => {
      const month = new Date(o.createdAt).toISOString().slice(0, 7);
      if (!monthlyMap[month]) {
        monthlyMap[month] = {
          month,
          totalOrders: 0,
          deliveredOrders: 0,
          cancelledOrders: 0,
          revenue: 0,
          discounts: 0,
        };
      }
      monthlyMap[month].totalOrders += 1;
      if (o.orderStatus === "delivered") monthlyMap[month].deliveredOrders += 1;
      if (o.orderStatus === "cancelled") {
        monthlyMap[month].cancelledOrders += 1;
      } else {
        monthlyMap[month].revenue += o.totalAmount || 0;
        monthlyMap[month].discounts += o.discountAmount || 0;
      }
    });

    res.status(200).json({
      success: true,
      monthlyReports: Object.values(monthlyMap),
      totalRecords: orders.length,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getSettings = async function (req, res, next) {
  try {
    let settings = await Setting.findOne({ key: "global" });
    if (!settings) {
      settings = await Setting.create({ key: "global" });
    }
    res.status(200).json({ success: true, settings });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const updateSettings = async function (req, res, next) {
  try {
    let settings = await Setting.findOne({ key: "global" });
    if (!settings) {
      settings = new Setting({ key: "global" });
    }

    const allowed = [
      "platformName",
      "deliveryFee",
      "freeDeliveryAbove",
      "taxPercentage",
      "supportEmail",
      "supportPhone",
      "maintenanceMode",
      "allowNewRegistrations",
    ];

    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    await settings.save();
    res.status(200).json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const verifyRestaurant = async function (req, res, next) {
  try {
    const rest = await restaurantModel.findById(req.params.id);
    if (!rest) {
      return next(new httpError("Restaurant not found", 404));
    }
    rest.isVerified = req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : !rest.isVerified;
    await rest.save();

    res.status(200).json({
      success: true,
      message: `Restaurant ${rest.isVerified ? "verified" : "unverified"}`,
      restaurant: rest,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  getAll,
  getStats,
  getReports,
  getSettings,
  updateSettings,
  verifyRestaurant,
};
