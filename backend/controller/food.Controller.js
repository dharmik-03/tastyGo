import food from "../model/FoodModel.js";
import restaurantModel from "../model/restaurant.model.js";
import Review from "../model/review.model.js";
import httpError from "../middlewares/httpError.js";
import cloudinary from "../config/cloudinary.js";

const add = async function (req, res, next) {
  try {
    const {
      name,
      price,
      discountPrice,
      owner,
      restaurantName,
      description,
      isAvailable,
      isVeg,
      prepTime,
      tags,
      category,
      image,
    } = req.body;

    if (!name || price === undefined || !restaurantName || !description || !category) {
      return next(
        new httpError(
          "Name, price, restaurant, description, and category are required",
          400
        )
      );
    }

    const restaurantDoc = await restaurantModel.findById(restaurantName);
    if (!restaurantDoc) {
      return next(new httpError("Selected restaurant not found", 404));
    }

    if (
      req.user.Role === "provider" &&
      restaurantDoc.Owner?.toString() !== req.user._id.toString()
    ) {
      return next(new httpError("You can only add food to your own restaurant", 403));
    }

    const uploadedImages = req.files?.map((file) => file.path) || [];
    const uploadedCloudinaryIds = req.files?.map((file) => file.filename) || [];

    const fallbackImages = image
      ? Array.isArray(image)
        ? image
        : [image]
      : [];

    const finalImages = uploadedImages.length > 0 ? uploadedImages : fallbackImages;
    if (finalImages.length === 0) {
      return next(new httpError("At least one food image is required", 400));
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : typeof tags === "string"
        ? tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];

    const newFood = new food({
      name: name.trim(),
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      owner: owner || req.user._id,
      restaurantName,
      description: description.trim(),
      isAvailable: isAvailable !== undefined ? isAvailable === "true" || isAvailable === true : true,
      isVeg: isVeg !== undefined ? isVeg === "true" || isVeg === true : true,
      prepTime: prepTime || "15-20 mins",
      tags: parsedTags,
      category,
      image: finalImages,
      cloudinary_id: uploadedCloudinaryIds,
    });

    await newFood.save();
    await newFood.populate([
      { path: "owner", select: "name email" },
      { path: "category", select: "name image" },
      { path: "restaurantName", select: "RestaurantName City isOpen" },
    ]);

    res.status(201).json({ success: true, message: "new food added", newFood });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const update = async function (req, res, next) {
  try {
    const { id } = req.params;
    const existingFood = await food.findById(id);

    if (!existingFood) {
      return next(new httpError("Food not found", 404));
    }

    if (
      req.user.Role === "provider" &&
      existingFood.owner?.toString() !== req.user._id.toString()
    ) {
      // Also allow if user owns the restaurant
      const rest = await restaurantModel.findById(existingFood.restaurantName);
      if (!rest || rest.Owner?.toString() !== req.user._id.toString()) {
        return next(new httpError("Not authorized to update this food item", 403));
      }
    }

    const {
      name,
      price,
      discountPrice,
      restaurantName,
      description,
      isAvailable,
      isVeg,
      prepTime,
      tags,
      category,
      isVerified,
    } = req.body;

    if (name !== undefined) existingFood.name = name.trim();
    if (price !== undefined) existingFood.price = Number(price);
    if (discountPrice !== undefined) {
      existingFood.discountPrice = discountPrice ? Number(discountPrice) : null;
    }
    if (restaurantName !== undefined) existingFood.restaurantName = restaurantName;
    if (description !== undefined) existingFood.description = description.trim();
    if (isAvailable !== undefined) {
      existingFood.isAvailable = isAvailable === "true" || isAvailable === true;
    }
    if (isVeg !== undefined) {
      existingFood.isVeg = isVeg === "true" || isVeg === true;
    }
    if (prepTime !== undefined) existingFood.prepTime = prepTime;
    if (category !== undefined) existingFood.category = category;
    if (tags !== undefined) {
      existingFood.tags = Array.isArray(tags)
        ? tags
        : typeof tags === "string"
          ? tags.split(",").map((t) => t.trim()).filter(Boolean)
          : [];
    }
    if (isVerified !== undefined && req.user.Role === "admin") {
      existingFood.isVerified = isVerified === "true" || isVerified === true;
    }

    if (req.files && req.files.length > 0) {
      for (const cid of existingFood.cloudinary_id || []) {
        if (cid) await cloudinary.uploader.destroy(cid).catch(() => {});
      }
      existingFood.image = req.files.map((file) => file.path);
      existingFood.cloudinary_id = req.files.map((file) => file.filename);
    }

    await existingFood.save();
    await existingFood.populate([
      { path: "category", select: "name image" },
      { path: "owner", select: "name email" },
      { path: "restaurantName", select: "RestaurantName City isOpen" },
    ]);

    res.status(200).json({
      success: true,
      message: "Food updated successfully",
      updatedFood: existingFood,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const toggleAvailability = async function (req, res, next) {
  try {
    const existingFood = await food.findById(req.params.id);
    if (!existingFood) {
      return next(new httpError("Food not found", 404));
    }

    if (req.user.Role === "provider") {
      const rest = await restaurantModel.findById(existingFood.restaurantName);
      if (
        existingFood.owner?.toString() !== req.user._id.toString() &&
        rest?.Owner?.toString() !== req.user._id.toString()
      ) {
        return next(new httpError("Not authorized", 403));
      }
    }

    existingFood.isAvailable = !existingFood.isAvailable;
    await existingFood.save();

    res.status(200).json({
      success: true,
      message: `Food marked as ${existingFood.isAvailable ? "available" : "unavailable"}`,
      food: existingFood,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const Delete = async function (req, res, next) {
  try {
    const existingFood = await food.findById(req.params.id);

    if (!existingFood) {
      return next(new httpError("Food not found", 404));
    }

    if (req.user.Role === "provider") {
      const rest = await restaurantModel.findById(existingFood.restaurantName);
      if (
        existingFood.owner?.toString() !== req.user._id.toString() &&
        rest?.Owner?.toString() !== req.user._id.toString()
      ) {
        return next(new httpError("Not authorized to delete this food item", 403));
      }
    }

    for (const cid of existingFood.cloudinary_id || []) {
      if (cid) await cloudinary.uploader.destroy(cid).catch(() => {});
    }

    await existingFood.deleteOne();

    res.status(200).json({
      success: true,
      message: "Food deleted successfully",
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getAllFood = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      RestaurantName,
      restaurantId,
      isAvailable,
      isVeg,
      minPrice,
      maxPrice,
      sort = "createdAt",
      order = "desc",
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } },
        { tags: { $regex: search.trim(), $options: "i" } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    if (RestaurantName || restaurantId) {
      filter.restaurantName = RestaurantName || restaurantId;
    }

    if (isAvailable !== undefined && isAvailable !== "") {
      filter.isAvailable = isAvailable === "true";
    }

    if (isVeg !== undefined && isVeg !== "") {
      filter.isVeg = isVeg === "true";
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== "") filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== "") filter.price.$lte = Number(maxPrice);
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Math.min(100, Number(limit) || 12));

    const allowedSort = ["createdAt", "price", "rating", "name"];
    const sortField = allowedSort.includes(sort) ? sort : "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;

    const totalFood = await food.countDocuments(filter);

    const foods = await food
      .find(filter)
      .populate("category")
      .populate("owner", "name email")
      .populate("restaurantName")
      .sort({ [sortField]: sortOrder })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      message: foods.length ? "Food data found" : "No food items match your filters",
      totalFood,
      page: pageNum,
      foods,
      totalPages: Math.ceil(totalFood / limitNum),
      currentPage: pageNum,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getFoodById = async (req, res, next) => {
  try {
    const item = await food
      .findById(req.params.id)
      .populate("category")
      .populate("restaurantName")
      .populate("owner", "name");

    if (!item) {
      return next(new httpError("Food item not found", 404));
    }

    const relatedFoods = await food
      .find({
        _id: { $ne: item._id },
        $or: [{ category: item.category?._id }, { restaurantName: item.restaurantName?._id }],
      })
      .populate("restaurantName", "RestaurantName deliveryTime")
      .limit(4);

    const reviews = await Review.find({ food: item._id })
      .populate("user", "name image")
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      food: item,
      relatedFoods,
      reviews,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getMyFoods = async (req, res, next) => {
  try {
    const myRestaurants = await restaurantModel
      .find({ Owner: req.user._id })
      .select("_id");
    const restIds = myRestaurants.map((r) => r._id);

    const query =
      req.user.Role === "admin"
        ? {}
        : {
            $or: [{ owner: req.user._id }, { restaurantName: { $in: restIds } }],
          };

    const foods = await food
      .find(query)
      .populate("category", "name")
      .populate("restaurantName", "RestaurantName City")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      foods,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getSearchSuggestions = async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) {
      return res.status(200).json({ success: true, foods: [], restaurants: [] });
    }

    const regex = { $regex: q, $options: "i" };

    const [foods, restaurants] = await Promise.all([
      food
        .find({ name: regex, isAvailable: true })
        .select("name price image restaurantName")
        .populate("restaurantName", "RestaurantName")
        .limit(5)
        .lean(),
      restaurantModel
        .find({ RestaurantName: regex })
        .select("RestaurantName City Image rating")
        .limit(4)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      foods,
      restaurants,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  add,
  update,
  toggleAvailability,
  Delete,
  getAllFood,
  getFoodById,
  getMyFoods,
  getSearchSuggestions,
};
