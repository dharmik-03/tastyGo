import express from "express";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import { RestaurantImage } from "../middlewares/upload.js";
import restaurantController from "../controller/restaurant.Controller.js";
import validate from "../middlewares/validate.js";
import { restaurant } from "../validation/restaurantSchema.js";

const router = express.Router();

router.post(
  "/addRestaurant",
  auth,
  RestaurantImage.single("Image"),
  validate(restaurant),
  restaurantController.add
);
router.get("/getAllrestaurant", restaurantController.getAllRestaurant);
router.get("/my", auth, restaurantController.getMyRestaurants);
router.get(
  "/analytics/summary",
  auth,
  checkRole("admin", "provider"),
  restaurantController.getProviderAnalytics
);
router.get("/:id", restaurantController.getRestaurantById);
router.patch(
  "/update/:id",
  auth,
  RestaurantImage.single("Image"),
  restaurantController.updateRestaurant
);
router.patch("/toggle-open/:id", auth, restaurantController.toggleOpen);
router.delete("/delete/:id", auth, restaurantController.deleteRestaurant);

export default router;
