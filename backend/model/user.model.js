import mongoose from "mongoose";
import httpError from "../middlewares/httpError.js";
import bcrypt from "bcryptjs";
import JWT from "jsonwebtoken";

const addressSubSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, default: "Home" },
    street: { type: String, required: true, trim: true },
    city: { type: String, trim: true, default: "" },
    state: { type: String, trim: true, default: "" },
    pincode: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      validate: (value) => {
        if (value.toLowerCase() === "password") {
          throw new httpError("Password cannot be set as 'password'", 400);
        }
      },
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    savedAddresses: [addressSubSchema],
    MobileNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    Role: {
      type: String,
      enum: ["user", "provider", "admin"],
      default: "user",
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "food",
      },
    ],
    resetPasswordToken: {
      type: String,
      default: null,
    },
    resetPasswordExpire: {
      type: Date,
      default: null,
    },
    tokens: [
      {
        token: {
          type: String,
          required: true,
        },
      },
    ],
    image: {
      type: String,
    },
    cloudinary_id: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

UserSchema.virtual("restaurants", {
  ref: "restaurantModel",
  localField: "_id",
  foreignField: "Owner",
});

UserSchema.pre("save", async function () {
  const user = this;
  if (user.isModified("password")) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

UserSchema.statics.findByCredentials = async function (email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = await this.findOne({ email: normalizedEmail });

  if (!user) {
    throw new httpError("Invalid email or password", 401);
  }

  if (user.isBlocked) {
    throw new httpError("Your account has been suspended. Please contact support.", 403);
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new httpError("Invalid email or password", 401);
  }

  return user;
};

UserSchema.methods.generateAuthToken = async function () {
  const user = this;
  const token = JWT.sign(
    { _id: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  if (!token) {
    throw new httpError("Failed to generate token", 500);
  }

  // Keep up to last 10 active tokens so array doesn't grow unbounded
  user.tokens = user.tokens.slice(-9).concat({ token });
  await user.save();
  return token;
};

UserSchema.methods.toJSON = function () {
  const user = this;
  const userObject = user.toObject();

  delete userObject.password;
  delete userObject.tokens;
  delete userObject.resetPasswordToken;
  delete userObject.resetPasswordExpire;
  delete userObject.__v;

  return userObject;
};

const User = mongoose.model("user", UserSchema);

export default User;
