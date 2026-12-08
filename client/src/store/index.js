import { combineReducers, configureStore, createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    isLoggedIn: Boolean(localStorage.getItem("userId")),
    role: localStorage.getItem("userRole") || "reader",
    savedBlogIds: [],
  },
  reducers: {
    login(state, action) {
      state.isLoggedIn = true;
      if (action.payload?.role) {
        state.role = action.payload.role;
        localStorage.setItem("userRole", action.payload.role);
      }
      if (Array.isArray(action.payload?.savedBlogIds)) {
        state.savedBlogIds = action.payload.savedBlogIds;
      }
    },
    setRole(state, action) {
      const nextRole = action.payload === "writer" ? "writer" : "reader";
      state.role = nextRole;
      localStorage.setItem("userRole", nextRole);
    },
    setSavedBlogs(state, action) {
      state.savedBlogIds = Array.isArray(action.payload) ? action.payload : [];
    },
    logout(state) {
      localStorage.removeItem("userId");
      localStorage.removeItem("userRole");
      state.isLoggedIn = false;
      state.role = "reader";
      state.savedBlogIds = [];
    },
  },
});

const themeSlice = createSlice({
  name: "theme",
  initialState: {
    isDarkmode: false,
  },
  reducers: {
    setDarkmode: (state, action) => {
      state.isDarkmode = action.payload;
    },
  },
});

export const authActions = authSlice.actions;
export const setDarkmode = themeSlice.actions.setDarkmode;

const rootReducer = combineReducers({
  auth: authSlice.reducer,
  theme: themeSlice.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
});
