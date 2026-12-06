import Order from "../model/order.Model.js";
import food from "../model/FoodModel.js";
import restaurantModel from "../model/restaurant.model.js";
import Coupon from "../model/coupon.model.js";
import Payment from "../model/payment.model.js";
import Notification from "../model/notification.model.js";
import Setting from "../model/setting.model.js";
import httpError from "../middlewares/httpError.js";

const placeOrder = async function (req, res, next) {
  try {
    const userID = req.user._id;
    const {
      restaurant,
      items,
      deliveryAddress,
      phone,
      paymentMethod = "cod",
      couponCode,
      notes = "",
    } = req.body;

    if (!restaurant || !Array.isArray(items) || items.length === 0 || !deliveryAddress || !phone) {
      return next(
        new httpError("Restaurant, items, delivery address, and phone are required", 400)
      );
    }

    const restDoc = await restaurantModel.findById(restaurant);
    if (!restDoc) {
      return next(new httpError("Restaurant not found", 404));
    }

    const foodsID = items.map((item) => item.food);
    const foods = await food.find({ _id: { $in: foodsID } });

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const foodFound = foods.find(
        (f) => f._id.toString() === item.food.toString()
      );
      if (!foodFound) {
        return next(new httpError("One or more food items no longer exist", 404));
      }
      if (!foodFound.isAvailable) {
        return next(new httpError(`${foodFound.name} is currently unavailable`, 400));
      }

      const unitPrice =
        foodFound.discountPrice && foodFound.discountPrice < foodFound.price
          ? Number(foodFound.discountPrice)
          : Number(foodFound.price);

      const qty = Math.max(1, Number(item.quantity) || 1);
      subtotal += unitPrice * qty;

      orderItems.push({
        food: foodFound._id,
        quantity: qty,
        price: unitPrice,
      });
    }

    // Platform fee/tax settings
    const settings = await Setting.findOne({ key: "global" });
    const baseDeliveryFee =
      restDoc.deliveryFee !== undefined
        ? restDoc.deliveryFee
        : settings?.deliveryFee ?? 30;
    const freeAbove = settings?.freeDeliveryAbove ?? 499;
    const deliveryFee = subtotal >= freeAbove ? 0 : baseDeliveryFee;
    const taxRate = settings?.taxPercentage ?? 5;
    const taxAmount = Math.round((subtotal * taxRate) / 100);

    // Validate coupon if supplied
    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode && couponCode.trim()) {
      const coupon = await Coupon.findOne({
        code: couponCode.trim().toUpperCase(),
        isActive: true,
      });

      if (!coupon) {
        return next(new httpError("Invalid coupon code", 400));
      }
      if (new Date(coupon.expiresAt) < new Date()) {
        return next(new httpError("This coupon has expired", 400));
      }
      if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
        return next(new httpError("Coupon usage limit reached", 400));
      }
      if (subtotal < coupon.minOrderAmount) {
        return next(
          new httpError(
            `Minimum order of ₹${coupon.minOrderAmount} required for this coupon`,
            400
          )
        );
      }

      if (coupon.discountType === "percentage") {
        discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscount) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscount);
        }
      } else {
        discountAmount = Math.min(subtotal, coupon.discountValue);
      }

      appliedCoupon = coupon.code;
      coupon.usedCount += 1;
      await coupon.save();
    }

    const totalAmount = Math.max(0, subtotal + deliveryFee + taxAmount - discountAmount);
    const isInstantPaid = paymentMethod !== "cod";

    const newOrder = await Order.create({
      customerName: userID,
      restaurant,
      items: orderItems,
      subtotal,
      deliveryFee,
      taxAmount,
      discountAmount,
      couponCode: appliedCoupon,
      totalAmount,
      deliveryAddress,
      phone,
      paymentMethod,
      paymentStatus: isInstantPaid ? "paid" : "pending",
      paymentId: isInstantPaid ? `PAY_${Date.now()}` : null,
      notes,
      statusHistory: [
        {
          status: "pending",
          note: "Order placed by customer",
        },
      ],
    });

    await Payment.create({
      order: newOrder._id,
      user: userID,
      restaurant,
      amount: totalAmount,
      method: paymentMethod,
      status: isInstantPaid ? "paid" : "pending",
      paidAt: isInstantPaid ? new Date() : null,
    });

    // Notify customer & restaurant owner
    await Promise.all([
      Notification.create({
        user: userID,
        title: "Order Placed Successfully",
        message: `Your order at ${restDoc.RestaurantName} (₹${totalAmount}) has been placed.`,
        type: "order",
        link: `/orders`,
      }),
      restDoc.Owner
        ? Notification.create({
            user: restDoc.Owner,
            title: "New Incoming Order!",
            message: `New order worth ₹${totalAmount} received for ${restDoc.RestaurantName}.`,
            type: "order",
            link: `/restaurant-dashboard`,
          })
        : Promise.resolve(),
    ]).catch(() => {});

    const orderPopulate = await newOrder.populate([
      { path: "customerName", select: "name email MobileNumber" },
      { path: "restaurant", select: "RestaurantName Image City deliveryTime" },
      { path: "items.food", select: "name price description image" },
    ]);

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: orderPopulate,
    });
  } catch (error) {
    return next(new httpError(error.message, 500));
  }
};

const getMyOrders = async function (req, res, next) {
  try {
    const orders = await Order.find({ customerName: req.user._id })
      .populate("restaurant", "RestaurantName Image City Location ContactNumber")
      .populate("items.food", "name price image isVeg")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getOrderById = async function (req, res, next) {
  try {
    const order = await Order.findById(req.params.id)
      .populate("customerName", "name email MobileNumber")
      .populate("restaurant", "RestaurantName Image City Location ContactNumber Owner")
      .populate("items.food", "name price image isVeg description");

    if (!order) {
      return next(new httpError("Order not found", 404));
    }

    const isCustomer = order.customerName?._id?.toString() === req.user._id.toString();
    const isOwner = order.restaurant?.Owner?.toString() === req.user._id.toString();
    const isAdmin = req.user.Role === "admin";

    if (!isCustomer && !isOwner && !isAdmin) {
      return next(new httpError("Not authorized to view this order", 403));
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getRestaurantOrders = async function (req, res, next) {
  try {
    const { status } = req.query;
    const myRestaurants = await restaurantModel
      .find({ Owner: req.user._id })
      .select("_id");
    const restIds = myRestaurants.map((r) => r._id);

    const filter =
      req.user.Role === "admin" ? {} : { restaurant: { $in: restIds } };
    if (status && status !== "all") {
      filter.orderStatus = status;
    }

    const orders = await Order.find(filter)
      .populate("customerName", "name email MobileNumber")
      .populate("restaurant", "RestaurantName City")
      .populate("items.food", "name price image")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, orders });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getAllOrders = async function (req, res, next) {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status && status !== "all") {
      filter.orderStatus = status;
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));

    const totalOrders = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate("customerName", "name email MobileNumber")
      .populate("restaurant", "RestaurantName City")
      .populate("items.food", "name price image")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      totalOrders,
      page: pageNum,
      totalPages: Math.ceil(totalOrders / limitNum),
      orders,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const updateOrderStatus = async function (req, res, next) {
  try {
    const { status, rejectionReason, note } = req.body;
    const allowed = [
      "pending",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    if (!allowed.includes(status)) {
      return next(new httpError("Invalid order status", 400));
    }

    const order = await Order.findById(req.params.id).populate(
      "restaurant",
      "RestaurantName Owner"
    );
    if (!order) {
      return next(new httpError("Order not found", 404));
    }

    if (
      req.user.Role !== "admin" &&
      order.restaurant?.Owner?.toString() !== req.user._id.toString()
    ) {
      return next(new httpError("Not authorized to update this order", 403));
    }

    order.orderStatus = status;
    if (rejectionReason) {
      order.rejectionReason = rejectionReason;
    }

    order.statusHistory.push({
      status,
      note: note || rejectionReason || `Status updated to ${status.replace(/_/g, " ")}`,
    });

    if (status === "delivered" && order.paymentStatus === "pending") {
      order.paymentStatus = "paid";
      await Payment.findOneAndUpdate(
        { order: order._id },
        { status: "paid", paidAt: new Date() }
      );
    }

    if (status === "cancelled" && order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
      await Payment.findOneAndUpdate(
        { order: order._id },
        { status: "refunded" }
      );
    }

    await order.save();

    await Notification.create({
      user: order.customerName,
      title: `Order ${status.replace(/_/g, " ")}`,
      message: `Your order from ${order.restaurant?.RestaurantName || "restaurant"} is now ${status.replace(/_/g, " ")}.`,
      type: "order",
      link: `/orders`,
    }).catch(() => {});

    const updated = await Order.findById(order._id)
      .populate("customerName", "name email MobileNumber")
      .populate("restaurant", "RestaurantName City")
      .populate("items.food", "name price image");

    res.status(200).json({
      success: true,
      message: "Order status updated",
      order: updated,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const cancelOrder = async function (req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new httpError("Order not found", 404));
    }

    if (
      order.customerName.toString() !== req.user._id.toString() &&
      req.user.Role !== "admin"
    ) {
      return next(new httpError("Not authorized to cancel this order", 403));
    }

    if (!["pending", "confirmed"].includes(order.orderStatus)) {
      return next(
        new httpError("Order can only be cancelled while pending or confirmed", 400)
      );
    }

    order.orderStatus = "cancelled";
    order.rejectionReason = req.body.reason || "Cancelled by customer";
    order.statusHistory.push({
      status: "cancelled",
      note: order.rejectionReason,
    });

    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
      await Payment.findOneAndUpdate({ order: order._id }, { status: "refunded" });
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  placeOrder,
  getMyOrders,
  getOrderById,
  getRestaurantOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
};
