import express from "express";
import auth from "../middlewares/auth.js";
import notificationController from "../controller/notification.Controller.js";

const router = express.Router();

router.get("/my", auth, notificationController.getMyNotifications);
router.patch("/read-all", auth, notificationController.markAllAsRead);
router.patch("/read/:id", auth, notificationController.markAsRead);
router.delete("/:id", auth, notificationController.deleteNotification);

export default router;
