import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    RestaurantName: {
      type: String,
      required: true,
      trim: true,
    },
    Owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },
    Description: {
      type: String,
      trim: true,
      default: "",
    },
    Location: {
      type: String,
      required: true,
      trim: true,
    },
    City: {
      type: String,
      required: true,
      trim: true,
    },
    State: {
      type: String,
      required: true,
      trim: true,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    isVerified: {
      type: Boolean,
      default: true,
    },
    ContactNumber: {
      type: String,
      required: true,
      trim: true,
    },
    OpeningTime: {
      type: String,
      required: true,
    },
    ClosingTime: {
      type: String,
      required: true,
    },
    Image: {
      type: String,
      required: true,
    },
    cloudinaryId: {
      type: String,
      default: "",
    },
    cuisines: {
      type: [String],
      default: [],
    },
    deliveryTime: {
      type: String,
      default: "25-35 mins",
    },
    minOrder: {
      type: Number,
      default: 99,
    },
    deliveryFee: {
      type: Number,
      default: 30,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const restaurantModel = mongoose.model("restaurantModel", restaurantSchema);

export default restaurantModel;
