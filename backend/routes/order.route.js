import express from "express";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import orderController from "../controller/order.Controller.js";

const router = express.Router();

router.post("/add", auth, orderController.placeOrder);
router.get("/my-orders", auth, orderController.getMyOrders);
router.get(
  "/restaurant-orders",
  auth,
  checkRole("admin", "provider"),
  orderController.getRestaurantOrders
);
router.get("/all", auth, checkRole("admin"), orderController.getAllOrders);
router.get("/:id", auth, orderController.getOrderById);
router.patch(
  "/status/:id",
  auth,
  checkRole("admin", "provider"),
  orderController.updateOrderStatus
);
router.patch("/cancel/:id", auth, orderController.cancelOrder);

export default router;
