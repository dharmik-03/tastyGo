import restaurantModel from "../model/restaurant.model.js";
import foodModel from "../model/FoodModel.js";
import Review from "../model/review.model.js";
import Order from "../model/order.Model.js";
import httpError from "../middlewares/httpError.js";
import cloudinary from "../config/cloudinary.js";

const add = async (req, res, next) => {
  try {
    const {
      RestaurantName,
      Description,
      Location,
      City,
      State,
      isOpen,
      ContactNumber,
      OpeningTime,
      ClosingTime,
      Image,
      cuisines,
      deliveryTime,
      minOrder,
      deliveryFee,
    } = req.body;

    const imageUrl = req.file?.path || Image;
    if (!imageUrl) {
      return next(new httpError("Restaurant image is required", 400));
    }

    let parsedCuisines = [];
    if (Array.isArray(cuisines)) {
      parsedCuisines = cuisines;
    } else if (typeof cuisines === "string" && cuisines.trim()) {
      parsedCuisines = cuisines.split(",").map((c) => c.trim()).filter(Boolean);
    }

    const newRestaurant = await restaurantModel.create({
      RestaurantName,
      Description,
      Location,
      City,
      State,
      isOpen: isOpen !== undefined ? isOpen : true,
      ContactNumber,
      OpeningTime,
      ClosingTime,
      Owner: req.user._id,
      Image: imageUrl,
      cloudinaryId: req.file?.filename || "",
      cuisines: parsedCuisines,
      deliveryTime: deliveryTime || "25-35 mins",
      minOrder: minOrder !== undefined ? Number(minOrder) : 99,
      deliveryFee: deliveryFee !== undefined ? Number(deliveryFee) : 30,
    });

    res.status(201).json({
      success: true,
      message: "new restaurant added",
      newRestaurant,
    });
  } catch (error) {
    return next(new httpError(error.message, 500));
  }
};

const getAllRestaurant = async function (req, res, next) {
  try {
    let {
      page = 1,
      limit = 12,
      isOpen,
      search,
      city,
      cuisine,
      sort = "createdAt",
      order = "desc",
    } = req.query;

    page = Math.max(1, Number(page) || 1);
    limit = Math.max(1, Math.min(100, Number(limit) || 12));

    const filter = {};

    if (city) {
      filter.City = { $regex: city.trim(), $options: "i" };
    }

    if (search) {
      filter.$or = [
        { RestaurantName: { $regex: search.trim(), $options: "i" } },
        { City: { $regex: search.trim(), $options: "i" } },
        { Location: { $regex: search.trim(), $options: "i" } },
        { cuisines: { $regex: search.trim(), $options: "i" } },
      ];
    }

    if (cuisine) {
      filter.cuisines = { $regex: cuisine.trim(), $options: "i" };
    }

    if (isOpen !== undefined && isOpen !== "") {
      filter.isOpen = isOpen === "true";
    }

    const allowedSort = ["createdAt", "rating", "RestaurantName", "deliveryFee", "minOrder"];
    const sortField = allowedSort.includes(sort) ? sort : "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;

    const totalRestaurant = await restaurantModel.countDocuments(filter);

    const restaurant = await restaurantModel
      .find(filter)
      .populate("Owner", "name email address")
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      message: restaurant.length ? "restaurant data found" : "No restaurants found",
      page,
      totalRestaurant,
      totalPages: Math.ceil(totalRestaurant / limit),
      restaurant,
    });
  } catch (error) {
    return next(new httpError(error.message, 500));
  }
};

const getMyRestaurants = async function (req, res, next) {
  try {
    const query = req.user.Role === "admin" ? {} : { Owner: req.user._id };
    const restaurants = await restaurantModel
      .find(query)
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      restaurants,
    });
  } catch (error) {
    return next(new httpError(error.message, 500));
  }
};

const getRestaurantById = async function (req, res, next) {
  try {
    const { id } = req.params;
    const restaurant = await restaurantModel
      .findById(id)
      .populate("Owner", "name email MobileNumber")
      .lean();

    if (!restaurant) {
      return next(new httpError("Restaurant not found", 404));
    }

    const foods = await foodModel
      .find({ restaurantName: id })
      .populate("category", "name image")
      .sort({ createdAt: -1 })
      .lean();

    const reviews = await Review.find({ restaurant: id })
      .populate("user", "name image")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.status(200).json({
      success: true,
      restaurant,
      foods,
      reviews,
    });
  } catch (error) {
    return next(new httpError(error.message, 500));
  }
};

const deleteRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantModel.findById(req.params.id);
    if (!restaurant) {
      return next(new httpError("Restaurant not found", 404));
    }

    if (
      req.user.Role !== "admin" &&
      restaurant.Owner?.toString() !== req.user._id.toString()
    ) {
      return next(new httpError("Not authorized to delete this restaurant", 403));
    }

    if (restaurant.cloudinaryId) {
      await cloudinary.uploader.destroy(restaurant.cloudinaryId).catch(() => {});
    }

    await restaurant.deleteOne();

    res.status(200).json({
      success: true,
      message: "Restaurant deleted successfully",
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = await restaurantModel.findById(req.params.id);

    if (!restaurant) {
      return next(new httpError("Restaurant not found", 404));
    }

    if (
      req.user.Role !== "admin" &&
      restaurant.Owner?.toString() !== req.user._id.toString()
    ) {
      return next(new httpError("Not authorized to update this restaurant", 403));
    }

    const updates = Object.keys(req.body || {});
    const allowedFields = [
      "RestaurantName",
      "Description",
      "Location",
      "City",
      "State",
      "isOpen",
      "ContactNumber",
      "OpeningTime",
      "ClosingTime",
      "cuisines",
      "deliveryTime",
      "minOrder",
      "deliveryFee",
      "Image",
    ];

    if (req.user.Role === "admin") {
      allowedFields.push("isVerified");
    }

    const isValidUpdate = updates.every((field) => allowedFields.includes(field));
    if (!isValidUpdate) {
      return next(new httpError("Only allowed fields can be updated", 400));
    }

    if (req.file) {
      if (restaurant.cloudinaryId) {
        await cloudinary.uploader.destroy(restaurant.cloudinaryId).catch(() => {});
      }
      restaurant.Image = req.file.path;
      restaurant.cloudinaryId = req.file.filename;
    }

    updates.forEach((field) => {
      if (field === "cuisines" && typeof req.body.cuisines === "string") {
        restaurant.cuisines = req.body.cuisines
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);
      } else {
        restaurant[field] = req.body[field];
      }
    });

    await restaurant.save();

    res.status(200).json({
      success: true,
      message: "Restaurant updated successfully",
      restaurant,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const toggleOpen = async (req, res, next) => {
  try {
    const restaurant = await restaurantModel.findById(req.params.id);
    if (!restaurant) {
      return next(new httpError("Restaurant not found", 404));
    }

    if (
      req.user.Role !== "admin" &&
      restaurant.Owner?.toString() !== req.user._id.toString()
    ) {
      return next(new httpError("Not authorized", 403));
    }

    restaurant.isOpen = !restaurant.isOpen;
    await restaurant.save();

    res.status(200).json({
      success: true,
      message: `Restaurant is now ${restaurant.isOpen ? "Open" : "Closed"}`,
      restaurant,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getProviderAnalytics = async (req, res, next) => {
  try {
    const myRestaurants = await restaurantModel.find({ Owner: req.user._id }).lean();
    const restaurantIds = myRestaurants.map((r) => r._id);

    const [orders, foods, reviews] = await Promise.all([
      Order.find({ restaurant: { $in: restaurantIds } })
        .populate("items.food", "name price")
        .lean(),
      foodModel.find({ restaurantName: { $in: restaurantIds } }).lean(),
      Review.find({ restaurant: { $in: restaurantIds } }).lean(),
    ]);

    const deliveredOrders = orders.filter((o) => o.orderStatus === "delivered");
    const nonCancelledOrders = orders.filter((o) => o.orderStatus !== "cancelled");

    const totalEarnings = deliveredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const pendingRevenue = nonCancelledOrders
      .filter((o) => o.orderStatus !== "delivered")
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    const statusCounts = {
      pending: 0,
      confirmed: 0,
      preparing: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
    };

    orders.forEach((o) => {
      if (statusCounts[o.orderStatus] !== undefined) {
        statusCounts[o.orderStatus] += 1;
      }
    });

    // Daily earnings last 7 days
    const dailyMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap[key] = { date: key, revenue: 0, orders: 0 };
    }

    nonCancelledOrders.forEach((o) => {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      if (dailyMap[key]) {
        dailyMap[key].orders += 1;
        if (o.orderStatus === "delivered") {
          dailyMap[key].revenue += o.totalAmount || 0;
        }
      }
    });

    // Top selling foods
    const foodSales = {};
    nonCancelledOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const fId = item.food?._id?.toString() || item.food?.toString();
        const fName = item.food?.name || "Food Item";
        if (!fId) return;
        if (!foodSales[fId]) {
          foodSales[fId] = { name: fName, quantity: 0, revenue: 0 };
        }
        foodSales[fId].quantity += item.quantity || 1;
        foodSales[fId].revenue += (item.price || item.food?.price || 0) * (item.quantity || 1);
      });
    });

    const topFoods = Object.values(foodSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const avgRating = reviews.length
      ? Number((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
      : 0;

    res.status(200).json({
      success: true,
      analytics: {
        totalRestaurants: myRestaurants.length,
        totalFoods: foods.length,
        availableFoods: foods.filter((f) => f.isAvailable).length,
        totalOrders: orders.length,
        totalEarnings,
        pendingRevenue,
        avgRating,
        totalReviews: reviews.length,
        statusCounts,
        dailyStats: Object.values(dailyMap),
        topFoods,
      },
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  add,
  getAllRestaurant,
  getMyRestaurants,
  getRestaurantById,
  updateRestaurant,
  deleteRestaurant,
  toggleOpen,
  getProviderAnalytics,
};
