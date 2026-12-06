import express from "express";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import couponController from "../controller/coupon.Controller.js";

const router = express.Router();

router.get("/active", couponController.getActiveCoupons);
router.post("/validate", auth, couponController.validateCoupon);
router.get("/all", auth, checkRole("admin"), couponController.getAllCoupons);
router.post("/add", auth, checkRole("admin"), couponController.createCoupon);
router.patch("/update/:id", auth, checkRole("admin"), couponController.updateCoupon);
router.delete("/delete/:id", auth, checkRole("admin"), couponController.deleteCoupon);

export default router;
