import "./App.css";
import { Route, Routes } from "react-router-dom";
import Header from "./componets/Header";
import Footer from "./componets/Footer";
import React, { useEffect, useMemo } from "react";
import Login from "./componets/Login";
import Blogs from "./componets/Blogs";
import UserBlogs from "./componets/UserBlogs";
import AddBlogs from "./componets/AddBlogs";
import BlogDetail from "./componets/BlogDetail";
import BlogView from "./componets/BlogView";
import { useDispatch, useSelector } from "react-redux";
import { authActions, setDarkmode } from "./store";
import { Box, CssBaseline, ThemeProvider } from "@mui/material";
import { getMuiTheme } from "./utils/theme";
import axios from "axios";
import config from "./config";

function App() {
  const dispatch = useDispatch();
  const isDark = useSelector((state) => state.theme.isDarkmode);
  const muiTheme = useMemo(() => getMuiTheme(isDark), [isDark]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) {
      dispatch(
        authActions.login({
          role: localStorage.getItem("userRole") || "reader",
        })
      );
      axios
        .get(`${config.BASE_URL}/api/users/${userId}`)
        .then((res) => {
          const u = res.data?.data?.user ?? res.data?.user;
          if (u) {
            const savedIds = Array.isArray(u.savedBlogs)
              ? u.savedBlogs.map((b) => (typeof b === "object" ? b._id : b))
              : [];
            dispatch(
              authActions.login({
                role: u.role || "reader",
                savedBlogIds: savedIds,
              })
            );
          }
        })
        .catch(() => { });
    }
    const savedTheme = localStorage.getItem("isDarkMode");
    if (savedTheme !== null) {
      try {
        dispatch(setDarkmode(JSON.parse(savedTheme)));
      } catch {
        // ignore invalid stored theme value
      }
    }
  }, [dispatch]);

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <header>
          <Header />
        </header>
        <Box component="main" sx={{ flex: 1, pb: 4 }}>
          <Routes>
            <Route path="/" element={<Blogs />} />
            <Route path="/login" element={<Login />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/blogs/:id" element={<BlogView />} />
            <Route path="/myBlogs" element={<UserBlogs />} />
            <Route path="/myBlogs/:id" element={<BlogDetail />} />
            <Route path="/blogs/add" element={<AddBlogs />} />
          </Routes>
        </Box>
        <Footer />
      </Box>
    </ThemeProvider>
  );
}

export default App;
