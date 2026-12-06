import express from "express";
import categoryController from "../controller/category.Controller.js";
import auth from "../middlewares/auth.js";
import checkRole from "../middlewares/checkRole.js";
import { categoryImage } from "../middlewares/upload.js";

const route = express.Router();

route.get("/all", categoryController.getAll);
route.post(
  "/add",
  auth,
  checkRole("admin"),
  categoryImage.single("image"),
  categoryController.add
);
route.patch(
  "/update/:id",
  auth,
  checkRole("admin"),
  categoryImage.single("image"),
  categoryController.update
);
route.delete("/delete/:id", auth, checkRole("admin"), categoryController.remove);

export default route;
