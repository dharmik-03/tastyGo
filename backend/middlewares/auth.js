import JWT from "jsonwebtoken";
import httpError from "./httpError.js";
import User from "../model/user.model.js";

const auth = async function (req, res, next) {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader) {
      return next(new httpError("Authentication header is required", 401));
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return next(new httpError("Authentication token is missing", 401));
    }

    const decoded = JWT.verify(token, process.env.JWT_SECRET);

    const user = await User.findOne({
      _id: decoded._id,
      "tokens.token": token,
    });

    if (!user) {
      return next(new httpError("Authentication failed. Please login again.", 401));
    }

    if (user.isBlocked) {
      return next(new httpError("Your account has been suspended. Contact support.", 403));
    }

    req.user = user;
    req.token = token;

    next();
  } catch (error) {
    next(new httpError("Invalid or expired session. Please login again.", 401));
  }
};

export default auth;
