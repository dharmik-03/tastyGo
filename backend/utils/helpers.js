import Coupon from "../model/coupon.model.js";
import httpError from "../middlewares/httpError.js";

export async function validateAndCalculateCoupon(code, subtotal) {
  const coupon = await Coupon.findOne({
    code: String(code).trim().toUpperCase(),
    isActive: true,
  });

  if (!coupon) {
    throw new httpError("Invalid coupon code", 400);
  }
  if (new Date(coupon.expiresAt) < new Date()) {
    throw new httpError("This coupon has expired", 400);
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new httpError("Coupon usage limit reached", 400);
  }
  if (subtotal < coupon.minOrderAmount) {
    throw new httpError(
      `Minimum order of ₹${coupon.minOrderAmount} required for this coupon`,
      400
    );
  }

  let discountAmount = 0;
  if (coupon.discountType === "percentage") {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
  } else {
    discountAmount = Math.min(subtotal, coupon.discountValue);
  }

  return { coupon, discountAmount };
}

export function createLast7DaysMap() {
  const dailyMap = {};
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    dailyMap[key] = { date: key, revenue: 0, orders: 0 };
  }
  return dailyMap;
}
