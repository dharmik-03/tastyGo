import Notification from "../model/notification.model.js";
import httpError from "../middlewares/httpError.js";

const getMyNotifications = async function (req, res, next) {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.status(200).json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const markAsRead = async function (req, res, next) {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notification) {
      return next(new httpError("Notification not found", 404));
    }
    res.status(200).json({ success: true, notification });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const markAllAsRead = async function (req, res, next) {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );
    res.status(200).json({ success: true, message: "All notifications marked as read" });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const deleteNotification = async function (req, res, next) {
  try {
    await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    res.status(200).json({ success: true, message: "Notification removed" });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
