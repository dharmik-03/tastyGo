import { createSlice } from "@reduxjs/toolkit";

let nextId = 1;

const toastSlice = createSlice({
  name: "toast",
  initialState: {
    items: [],
  },
  reducers: {
    showToast(state, action) {
      const { message, type = "success" } =
        typeof action.payload === "string"
          ? { message: action.payload }
          : action.payload;
      state.items.push({ id: nextId++, message, type });
    },
    removeToast(state, action) {
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
  },
});

export const { showToast, removeToast } = toastSlice.actions;

export default toastSlice.reducer;
