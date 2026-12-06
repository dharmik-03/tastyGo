import express from "express";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import paymentController from "../controller/payment.Controller.js";

const router = express.Router();

router.post("/process", auth, paymentController.processPayment);
router.get("/my", auth, paymentController.getMyPayments);
router.get("/all", auth, checkRole("admin"), paymentController.getAllPayments);
router.patch(
  "/update/:id",
  auth,
  checkRole("admin"),
  paymentController.updatePaymentStatus
);

export default router;
