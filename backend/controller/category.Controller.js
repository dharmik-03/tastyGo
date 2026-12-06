import category from "../model/categoryModel.js";
import Food from "../model/FoodModel.js";
import httpError from "../middlewares/httpError.js";
import cloudinary from "../config/cloudinary.js";

const add = async function (req, res, next) {
  try {
    const { name, description, image } = req.body;

    if (!name || !name.trim()) {
      return next(new httpError("Category name is required", 400));
    }

    const existing = await category.findOne({
      name: { $regex: `^${name.trim()}$`, $options: "i" },
    });
    if (existing) {
      return next(new httpError("Category already exists", 400));
    }

    const newCategory = new category({
      name: name.trim().toLowerCase(),
      description: description?.trim() || "",
      image: req.file?.path || image || "",
      Cloudinary_Id: req.file?.filename || "",
    });

    await newCategory.save();

    res.status(201).json({
      success: true,
      message: "new category added",
      newCategory,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getAll = async function (req, res, next) {
  try {
    const categories = await category.find().sort({ name: 1 }).lean();

    // Attach food count per category
    const counts = await Food.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => {
      if (c._id) countMap[c._id.toString()] = c.count;
    });

    const enriched = categories.map((cat) => ({
      ...cat,
      foodCount: countMap[cat._id.toString()] || 0,
    }));

    res.status(200).json({
      success: true,
      categories: enriched,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const update = async function (req, res, next) {
  try {
    const cat = await category.findById(req.params.id);
    if (!cat) {
      return next(new httpError("Category not found", 404));
    }

    const { name, description, isActive, image } = req.body;
    if (name !== undefined) cat.name = name.trim().toLowerCase();
    if (description !== undefined) cat.description = description.trim();
    if (isActive !== undefined) cat.isActive = isActive === "true" || isActive === true;
    if (image !== undefined && !req.file) cat.image = image;

    if (req.file) {
      if (cat.Cloudinary_Id) {
        await cloudinary.uploader.destroy(cat.Cloudinary_Id).catch(() => {});
      }
      cat.image = req.file.path;
      cat.Cloudinary_Id = req.file.filename;
    }

    await cat.save();

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: cat,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const remove = async function (req, res, next) {
  try {
    const cat = await category.findById(req.params.id);
    if (!cat) {
      return next(new httpError("Category not found", 404));
    }

    if (cat.Cloudinary_Id) {
      await cloudinary.uploader.destroy(cat.Cloudinary_Id).catch(() => {});
    }

    await cat.deleteOne();

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default { add, getAll, update, remove };
