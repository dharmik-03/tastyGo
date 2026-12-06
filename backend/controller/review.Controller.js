import Review from "../model/review.model.js";
import restaurantModel from "../model/restaurant.model.js";
import Food from "../model/FoodModel.js";
import httpError from "../middlewares/httpError.js";

const recalculateRatings = async (restaurantId, foodId) => {
  if (restaurantId) {
    const restReviews = await Review.find({ restaurant: restaurantId });
    const count = restReviews.length;
    const avg = count
      ? Number(
          (restReviews.reduce((s, r) => s + r.rating, 0) / count).toFixed(1)
        )
      : 0;
    await restaurantModel.findByIdAndUpdate(restaurantId, {
      rating: avg,
      numReviews: count,
    });
  }

  if (foodId) {
    const foodReviews = await Review.find({ food: foodId });
    const count = foodReviews.length;
    const avg = count
      ? Number(
          (foodReviews.reduce((s, r) => s + r.rating, 0) / count).toFixed(1)
        )
      : 0;
    await Food.findByIdAndUpdate(foodId, {
      rating: avg,
      numReviews: count,
    });
  }
};

const addReview = async function (req, res, next) {
  try {
    const { restaurant, food, order, rating, comment } = req.body;

    if (!restaurant || !rating || !comment) {
      return next(
        new httpError("Restaurant, rating, and review comment are required", 400)
      );
    }

    const review = await Review.create({
      user: req.user._id,
      restaurant,
      food: food || null,
      order: order || null,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment.trim(),
    });

    await recalculateRatings(restaurant, food);

    await review.populate("user", "name image");

    res.status(201).json({
      success: true,
      message: "Thank you for your review!",
      review,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getRestaurantReviews = async function (req, res, next) {
  try {
    const reviews = await Review.find({ restaurant: req.params.restaurantId })
      .populate("user", "name image")
      .populate("food", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getFoodReviews = async function (req, res, next) {
  try {
    const reviews = await Review.find({ food: req.params.foodId })
      .populate("user", "name image")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getMyRestaurantReviews = async function (req, res, next) {
  try {
    const myRestaurants = await restaurantModel
      .find({ Owner: req.user._id })
      .select("_id");
    const restIds = myRestaurants.map((r) => r._id);

    const reviews = await Review.find({ restaurant: { $in: restIds } })
      .populate("user", "name image")
      .populate("restaurant", "RestaurantName")
      .populate("food", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const replyToReview = async function (req, res, next) {
  try {
    const { reply } = req.body;
    if (!reply || !reply.trim()) {
      return next(new httpError("Reply message is required", 400));
    }

    const review = await Review.findById(req.params.id).populate(
      "restaurant",
      "Owner"
    );
    if (!review) {
      return next(new httpError("Review not found", 404));
    }

    if (
      req.user.Role !== "admin" &&
      review.restaurant?.Owner?.toString() !== req.user._id.toString()
    ) {
      return next(new httpError("Not authorized to reply to this review", 403));
    }

    review.reply = reply.trim();
    review.repliedAt = new Date();
    await review.save();

    res.status(200).json({
      success: true,
      message: "Reply added",
      review,
    });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const getAllReviews = async function (req, res, next) {
  try {
    const reviews = await Review.find()
      .populate("user", "name email image")
      .populate("restaurant", "RestaurantName")
      .populate("food", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

const deleteReview = async function (req, res, next) {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return next(new httpError("Review not found", 404));
    }

    if (
      req.user.Role !== "admin" &&
      review.user.toString() !== req.user._id.toString()
    ) {
      return next(new httpError("Not authorized to delete this review", 403));
    }

    const { restaurant, food } = review;
    await review.deleteOne();
    await recalculateRatings(restaurant, food);

    res.status(200).json({ success: true, message: "Review deleted" });
  } catch (error) {
    next(new httpError(error.message, 500));
  }
};

export default {
  addReview,
  getRestaurantReviews,
  getFoodReviews,
  getMyRestaurantReviews,
  replyToReview,
  getAllReviews,
  deleteReview,
};
