import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
    },
    platformName: {
      type: String,
      default: "TastyGo",
    },
    deliveryFee: {
      type: Number,
      default: 30,
      min: 0,
    },
    freeDeliveryAbove: {
      type: Number,
      default: 499,
      min: 0,
    },
    taxPercentage: {
      type: Number,
      default: 5,
      min: 0,
      max: 30,
    },
    supportEmail: {
      type: String,
      default: "support@tastygo.com",
    },
    supportPhone: {
      type: String,
      default: "+91 98765 43210",
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    allowNewRegistrations: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Setting = mongoose.model("setting", settingSchema);

export default Setting;
