import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { setDarkmode } from "../store";
import {
  AppBar,
  Avatar,
  Chip,
  Typography,
  Toolbar,
  Box,
  Button,
  Tabs,
  Tab,
  Container,
  IconButton,
  Tooltip,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import AddIcon from "@mui/icons-material/Add";
import MenuOutlinedIcon from "@mui/icons-material/MenuOutlined";
import axios from "axios";
import config from "../config";
import ProfileDrawer from "./ProfileDrawer";

const Header = () => {
  const dispatch = useDispatch();
  const isDark = useSelector((state) => state.theme.isDarkmode);
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const role = useSelector((state) => state.auth.role);
  const isWriter = role === "writer";

  const [value, setValue] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileSummary, setProfileSummary] = useState({ name: "", avatar: "" });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const path = location.pathname;
    if (isWriter && path.startsWith("/blogs/add")) {
      setValue(2);
    } else if (isWriter && path.startsWith("/myBlogs")) {
      setValue(1);
    } else if (path === "/" || path.startsWith("/blogs")) {
      setValue(0);
    } else {
      setValue(false);
    }
  }, [location.pathname, isWriter]);

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!isLoggedIn || !userId) {
      setProfileSummary({ name: "", avatar: "" });
      return;
    }

    axios
      .get(`${config.BASE_URL}/api/users/${userId}`)
      .then((res) => {
        const u = res.data?.data?.user ?? res.data?.user;
        if (u) {
          setProfileSummary({ name: u.name || "", avatar: u.avatar || "" });
        }
      })
      .catch(() => {});
  }, [isLoggedIn]);

  const handleTabChange = (e, newValue) => {
    setValue(newValue);
    localStorage.setItem("selectedTab", newValue);
  };

  const handleDarkModeToggle = () => {
    const newTheme = !isDark;
    localStorage.setItem("isDarkMode", JSON.stringify(newTheme));
    dispatch(setDarkmode(newTheme));
  };

  const handleLoginClick = () => {
    navigate("/login", { state: { isSignupButtonPressed: false } });
  };

  const handleSignupClick = () => {
    navigate("/login", { state: { isSignupButtonPressed: true } });
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        color="transparent"
        sx={{
          bgcolor: isDark
            ? "rgba(15, 23, 42, 0.85)"
            : "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: 1,
          borderColor: "divider",
          color: "text.primary",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 68, gap: 2 }}>
            <Box
              component={Link}
              to="/blogs"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                }}
              >
                <ArticleOutlinedIcon fontSize="small" />
              </Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}
              >
                BlogsApp
              </Typography>
            </Box>

            {isLoggedIn && (
              <Box sx={{ mx: "auto", display: { xs: "none", sm: "flex" } }}>
                <Tabs
                  value={value}
                  onChange={handleTabChange}
                  textColor="primary"
                  indicatorColor="primary"
                  sx={{
                    "& .MuiTab-root": {
                      fontWeight: 600,
                      fontSize: "0.9rem",
                      minHeight: 68,
                    },
                  }}
                >
                  <Tab component={Link} to="/blogs" label="All Blogs" />
                  {isWriter && (
                    <Tab component={Link} to="/myBlogs" label="My Blogs" />
                  )}
                  {isWriter && (
                    <Tab component={Link} to="/blogs/add" label="Write Blog" />
                  )}
                </Tabs>
              </Box>
            )}

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                ml: isLoggedIn ? { xs: "auto", sm: 0 } : "auto",
              }}
            >
              {!isLoggedIn ? (
                <>
                  <Button
                    onClick={handleLoginClick}
                    color="inherit"
                    sx={{ px: 2, borderRadius: 2 }}
                  >
                    Login
                  </Button>
                  <Button
                    onClick={handleSignupClick}
                    variant="contained"
                    disableElevation
                    sx={{ px: 2.5, borderRadius: 2 }}
                  >
                    Sign Up
                  </Button>
                </>
              ) : (
                <>
                  {isWriter && (
                    <Button
                      component={Link}
                      to="/blogs/add"
                      variant="contained"
                      disableElevation
                      size="small"
                      startIcon={<AddIcon />}
                      sx={{
                        display: { xs: "inline-flex", sm: "none" },
                        borderRadius: 2,
                      }}
                    >
                      Write
                    </Button>
                  )}

                  <Tooltip title="Open profile drawer">
                    <Button
                      onClick={() => setDrawerOpen(true)}
                      color="inherit"
                      sx={{
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 2.5,
                        px: 1.2,
                        py: 0.5,
                        gap: 1,
                        textTransform: "none",
                      }}
                    >
                      <Avatar
                        src={profileSummary.avatar || undefined}
                        imgProps={{ referrerPolicy: "no-referrer" }}
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          bgcolor: "primary.main",
                        }}
                      >
                        {profileSummary.name
                          ? profileSummary.name.charAt(0).toUpperCase()
                          : "U"}
                      </Avatar>
                      <Box
                        sx={{
                          display: { xs: "none", md: "flex" },
                          alignItems: "center",
                          gap: 0.8,
                        }}
                      >
                        <Typography variant="body2" fontWeight={600}>
                          {profileSummary.name || "Profile"}
                        </Typography>
                        <Chip
                          label={isWriter ? "Writer" : "Reader"}
                          size="small"
                          color={isWriter ? "primary" : "default"}
                          variant="outlined"
                          sx={{ height: 20, fontSize: "0.68rem", fontWeight: 700 }}
                        />
                      </Box>
                      <MenuOutlinedIcon fontSize="small" />
                    </Button>
                  </Tooltip>
                </>
              )}

              <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
                <IconButton
                  onClick={handleDarkModeToggle}
                  color="inherit"
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2,
                    width: 38,
                    height: 38,
                  }}
                >
                  {isDark ? (
                    <LightModeIcon fontSize="small" />
                  ) : (
                    <DarkModeIcon fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <ProfileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onProfileUpdated={(updated) =>
          setProfileSummary({
            name: updated?.name || "",
            avatar: updated?.avatar || "",
          })
        }
      />
    </>
  );
};

export default Header;
