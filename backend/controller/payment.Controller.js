import Payment from "../model/payment.model.js";
import Order from "../model/order.Model.js";
import httpError from "../middlewares/httpError.js";

const processPayment = async function (req, res, next) {
  try {
    const { orderId, method = "online" } = req.body;
    const order = await Order.findById(orderId);
    if (!order) {
      return next(new httpError("Order not found", 404));
    }

    if (
      order.customerName.toString() !== req.user._id.toString() &&
      req.user.Role !== "admin"
    ) {
      return next(new httpError("Not authorized", 403));
    }

    const transactionId = `TXN_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    order.paymentMethod = method;
    order.paymentStatus = "paid";
    order.paymentId = transactionId;
    await order.save();

    let payment = await Payment.findOne({ order: order._id });
    if (payment) {
      payment.method = method;
      payment.status = "paid";
      payment.transactionId = transactionId;
      payment.paidAt = new Date();
      await payment.save();
    } else {
      payment = await Payment.create({
        order: order._id,
        user: order.customerName,
        restaurant: order.restaurant,
        amount: order.totalAmount,
        method,
        status: "paid",
        transactionId,
        paidAt: new Date(),
      });
    }

    res.status(200).json({
      success: true,
      message: "Payment completed successfully",
      payment,
      order,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getMyPayments = async function (req, res, next) {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate("order", "orderStatus totalAmount createdAt")
      .populate("restaurant", "RestaurantName")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, payments });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getAllPayments = async function (req, res, next) {
  try {
    const { status, method } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (method && method !== "all") filter.method = method;

    const payments = await Payment.find(filter)
      .populate("user", "name email")
      .populate("restaurant", "RestaurantName")
      .populate("order", "orderStatus totalAmount")
      .sort({ createdAt: -1 });

    const totalPaid = payments
      .filter((p) => p.status === "paid")
      .reduce((s, p) => s + (p.amount || 0), 0);
    const totalPending = payments
      .filter((p) => p.status === "pending")
      .reduce((s, p) => s + (p.amount || 0), 0);

    res.status(200).json({
      success: true,
      summary: { totalPaid, totalPending, count: payments.length },
      payments,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const updatePaymentStatus = async function (req, res, next) {
  try {
    const { status } = req.body;
    const allowed = ["pending", "paid", "failed", "refunded"];
    if (!allowed.includes(status)) {
      return next(new httpError("Invalid payment status", 400));
    }

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return next(new httpError("Payment record not found", 404));
    }

    payment.status = status;
    if (status === "paid" && !payment.paidAt) {
      payment.paidAt = new Date();
    }
    await payment.save();

    await Order.findByIdAndUpdate(payment.order, { paymentStatus: status });

    res.status(200).json({
      success: true,
      message: "Payment status updated",
      payment,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  processPayment,
  getMyPayments,
  getAllPayments,
  updatePaymentStatus,
};
