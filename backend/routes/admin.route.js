import express from "express";
import userController from "../controller/user.Controller.js";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import adminController from "../controller/admin.Controller.js";

const router = express.Router();

router.patch("/update/:id", auth, checkRole("admin"), userController.update);
router.delete("/delete/:id", auth, checkRole("admin"), userController.deleteUser);
router.get("/getAll", auth, checkRole("admin"), adminController.getAll);
router.get("/stats", auth, checkRole("admin"), adminController.getStats);
router.get("/reports", auth, checkRole("admin"), adminController.getReports);
router.get("/settings", adminController.getSettings);
router.patch("/settings", auth, checkRole("admin"), adminController.updateSettings);
router.patch(
  "/restaurant/verify/:id",
  auth,
  checkRole("admin"),
  adminController.verifyRestaurant
);

export default router;
