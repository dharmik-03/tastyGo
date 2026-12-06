import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import path from "path";
import cloudinary from "../config/cloudinary.js";

const createUpload = ({
  folder,
  formats = ["jpeg", "jpg", "png", "webp"],
  allowedExt = [".jpg", ".jpeg", ".png", ".webp"],
  transformation,
  fileSize = 5 * 1024 * 1024,
  resource_type = "auto",
}) => {
  const storage = new CloudinaryStorage({
    cloudinary,
    params: async () => ({
      folder,
      allowed_formats: formats,
      transformation,
      resource_type,
    }),
  });

  return multer({
    storage,
    limits: { fileSize },
    fileFilter: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();

      if (allowedExt.includes(ext)) {
        return cb(null, true);
      }

      return cb(
        new Error(`Invalid file type. Allowed types: ${allowedExt.join(", ")}`),
        false
      );
    },
  });
};

export const profilePic = createUpload({
  folder: "tastyGo/Profile_Pic",
  formats: ["jpeg", "jpg", "png", "webp"],
  transformation: [
    { height: 800, width: 800, crop: "limit" },
    { fetch_format: "webp" },
    { quality: "auto" },
  ],
});

export const RestaurantImage = createUpload({
  folder: "tastyGo/RestaurantImage",
  formats: ["jpeg", "jpg", "png", "webp"],
  transformation: [
    { height: 800, width: 800, crop: "limit" },
    { fetch_format: "webp" },
    { quality: "auto" },
  ],
});

export const uploadDocument = createUpload({
  folder: "tastyGo/Documents",
  formats: ["jpg", "jpeg", "png", "pdf"],
  allowedExt: [".jpg", ".jpeg", ".png", ".pdf"],
  fileSize: 5 * 1024 * 1024,
  transformation: [{ quality: "auto", fetch_format: "auto" }],
});

export const foodImage = createUpload({
  folder: "tastyGo/food-image",
  formats: ["jpeg", "jpg", "png", "webp"],
  transformation: [
    { height: 800, width: 800, crop: "limit" },
    { fetch_format: "webp" },
    { quality: "auto" },
  ],
});

export const categoryImage = createUpload({
  folder: "tastyGo/categoryImage",
  formats: ["jpeg", "jpg", "png", "webp"],
  transformation: [
    { height: 800, width: 800, crop: "limit" },
    { fetch_format: "webp" },
    { quality: "auto" },
  ],
});
