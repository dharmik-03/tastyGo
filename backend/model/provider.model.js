import mongoose from "mongoose";

const providerSchema = new mongoose.Schema(
  {
    Providername: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    restaurants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "restaurantModel",
        required: true,
      },
    ],
    AccNumber: {
      type: String,
      required: true,
      unique: true,
    },
    documents: [
      {
        type: String,
      },
    ],
    cloudinary_Id: [
      {
        type: String,
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    rejectionReason: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const providerModel = mongoose.model("provider", providerSchema);

export default providerModel;
