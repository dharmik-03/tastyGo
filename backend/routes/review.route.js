import express from "express";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import reviewController from "../controller/review.Controller.js";

const router = express.Router();

router.post("/add", auth, reviewController.addReview);
router.get("/restaurant/:restaurantId", reviewController.getRestaurantReviews);
router.get("/food/:foodId", reviewController.getFoodReviews);
router.get(
  "/my-restaurant",
  auth,
  checkRole("admin", "provider"),
  reviewController.getMyRestaurantReviews
);
router.patch(
  "/reply/:id",
  auth,
  checkRole("admin", "provider"),
  reviewController.replyToReview
);
router.get("/all", auth, checkRole("admin"), reviewController.getAllReviews);
router.delete("/delete/:id", auth, reviewController.deleteReview);

export default router;
