import { createSlice } from "@reduxjs/toolkit";

const loadCart = () => {
  try {
    const raw = localStorage.getItem("tastygo_cart");
    return raw ? JSON.parse(raw) : { restaurant: null, items: [] };
  } catch {
    return { restaurant: null, items: [] };
  }
};

const saveCart = (state) => {
  localStorage.setItem(
    "tastygo_cart",
    JSON.stringify({ restaurant: state.restaurant, items: state.items })
  );
};

const initial = loadCart();

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    restaurant: initial.restaurant || null,
    items: initial.items || [],
    isDrawerOpen: false,
  },
  reducers: {
    addToCart(state, action) {
      const { food, quantity = 1 } = action.payload;
      const restObj =
        typeof food.restaurantName === "object"
          ? food.restaurantName
          : { _id: food.restaurantName, RestaurantName: "Restaurant" };

      // If cart already has items from a different restaurant, start fresh for the new restaurant
      if (
        state.restaurant &&
        state.restaurant._id !== restObj._id &&
        state.items.length > 0
      ) {
        state.items = [];
      }

      state.restaurant = {
        _id: restObj._id,
        RestaurantName: restObj.RestaurantName || "Restaurant",
        deliveryFee: restObj.deliveryFee ?? 30,
      };

      const effectivePrice =
        food.discountPrice && food.discountPrice < food.price
          ? Number(food.discountPrice)
          : Number(food.price);

      const existing = state.items.find((i) => i.foodId === food._id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({
          foodId: food._id,
          name: food.name,
          price: effectivePrice,
          originalPrice: Number(food.price),
          image: food.image?.[0] || "",
          isVeg: food.isVeg ?? true,
          quantity,
        });
      }
      saveCart(state);
    },
    updateQuantity(state, action) {
      const { foodId, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.foodId !== foodId);
      } else {
        const item = state.items.find((i) => i.foodId === foodId);
        if (item) item.quantity = quantity;
      }
      if (state.items.length === 0) {
        state.restaurant = null;
      }
      saveCart(state);
    },
    removeFromCart(state, action) {
      const foodId = action.payload;
      state.items = state.items.filter((i) => i.foodId !== foodId);
      if (state.items.length === 0) {
        state.restaurant = null;
      }
      saveCart(state);
    },
    clearCart(state) {
      state.items = [];
      state.restaurant = null;
      saveCart(state);
    },
    setCartDrawer(state, action) {
      state.isDrawerOpen = action.payload;
    },
  },
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  setCartDrawer,
} = cartSlice.actions;

export default cartSlice.reducer;
