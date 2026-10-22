import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  accessToken: sessionStorage.getItem("accessToken"),
  user: null,
  authReady: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    setAuth(state, action) {
      const { accessToken, user } = action.payload || {};

      state.accessToken = accessToken || null;
      state.user = user || null;

      if (accessToken) {
        sessionStorage.setItem("accessToken", accessToken);
      } else {
        sessionStorage.removeItem("accessToken");
      }

      state.authReady = true;
    },

    setAuthReady(state, action) {
      state.authReady = action.payload;
    },

    clearAuth(state) {
      state.accessToken = null;
      state.user = null;
      state.authReady = true;

      sessionStorage.removeItem("accessToken");
    },
  },
});

export const { setAuth, setAuthReady, clearAuth } = authSlice.actions;

export default authSlice.reducer;
