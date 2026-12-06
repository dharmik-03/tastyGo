import { createSlice } from "@reduxjs/toolkit";

// Load saved session from localStorage so login persists on refresh
const savedUser = (() => {
  try {
    const raw = localStorage.getItem("tastygo_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
})();

const savedToken = localStorage.getItem("tastygo_token") || null;

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: savedUser,
    token: savedToken,
    isAuthenticated: Boolean(savedToken && savedUser),
  },
  reducers: {
    setCredentials(state, action) {
      const { user, token } = action.payload;
      state.user = user;
      if (token) {
        state.token = token;
        localStorage.setItem("tastygo_token", token);
      }
      state.isAuthenticated = Boolean(state.token && user);
      localStorage.setItem("tastygo_user", JSON.stringify(user));
    },
    updateUserProfile(state, action) {
      state.user = action.payload;
      localStorage.setItem("tastygo_user", JSON.stringify(action.payload));
    },
    clearCredentials(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem("tastygo_token");
      localStorage.removeItem("tastygo_user");
    },
  },
});

export const { setCredentials, updateUserProfile, clearCredentials } =
  authSlice.actions;

export default authSlice.reducer;
