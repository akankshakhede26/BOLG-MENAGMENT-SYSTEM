import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { authActions } from "../store";
import { useNavigate, useLocation } from "react-router-dom";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import CreateOutlinedIcon from "@mui/icons-material/CreateOutlined";
import config from "../config";

const ROLE_OPTIONS = [
  {
    value: "reader",
    label: "Reader",
    description: "Read, search, like & bookmark stories",
    icon: AutoStoriesOutlinedIcon,
  },
  {
    value: "writer",
    label: "Writer",
    description: "Write, publish & manage your blogs",
    icon: CreateOutlinedIcon,
  },
];

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isSignupButtonPressed } = location.state || {};

  const [inputs, setInputs] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "reader",
    username: "",
    bio: "",
    avatar: "",
    location: "",
    website: "",
  });
  const [isSignup, setIsSignup] = useState(Boolean(isSignupButtonPressed));
  const [showPassword, setShowPassword] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "avatar") setAvatarError(false);
    setInputs((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  useEffect(() => {
    setIsSignup(Boolean(isSignupButtonPressed));
    setError("");
  }, [location.key, isSignupButtonPressed]);

  const sendRequest = async (type = "login") => {
    const payload =
      type === "signup"
        ? {
            name: inputs.name.trim(),
            email: inputs.email.trim(),
            password: inputs.password,
            role: inputs.role,
            username: inputs.username.trim(),
            bio: inputs.bio.trim(),
            avatar: inputs.avatar.trim(),
            location: inputs.location.trim(),
            website: inputs.website.trim(),
          }
        : {
            email: inputs.email.trim(),
            password: inputs.password,
          };

    const res = await axios.post(`${config.BASE_URL}/api/users/${type}`, payload);
    return res.data?.data ?? res.data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isSignup) {
      if (inputs.password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (inputs.password !== inputs.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);
    try {
      const data = await sendRequest(isSignup ? "signup" : "login");
      const user = data?.user;
      const userId = user?._id;
      if (!userId) {
        setError("Authentication succeeded but user ID was missing.");
        return;
      }
      const userRole = user?.role || "reader";
      const savedIds = Array.isArray(user?.savedBlogs)
        ? user.savedBlogs.map((b) => (typeof b === "object" ? b._id : b))
        : [];
      localStorage.setItem("userId", userId);
      localStorage.setItem("userRole", userRole);
      dispatch(authActions.login({ role: userRole, savedBlogIds: savedIds }));
      navigate("/blogs");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Authentication failed. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, sm: 7 } }}>
      <Paper
        elevation={0}
        sx={{
          maxWidth: isSignup ? 580 : 440,
          mx: "auto",
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          border: 1,
          borderColor: "divider",
          boxShadow: "0 12px 32px rgba(15, 23, 42, 0.08)",
          transition: "max-width 0.25s ease",
        }}
      >
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2.5,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 1.5,
            }}
          >
            <LockOutlinedIcon />
          </Box>
          <Typography variant="h5" fontWeight={700} gutterBottom>
            {isSignup ? "Create your account" : "Welcome back"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isSignup
              ? "Choose your role and fill in your account & optional profile details."
              : "Sign in to your Reader or Writer account."}
          </Typography>
        </Box>

        <Tabs
          value={isSignup ? 1 : 0}
          onChange={(_, val) => {
            setIsSignup(val === 1);
            setError("");
          }}
          variant="fullWidth"
          sx={{
            mb: 3,
            bgcolor: "action.hover",
            borderRadius: 2,
            p: 0.5,
            minHeight: 42,
            "& .MuiTabs-indicator": {
              display: "none",
            },
            "& .MuiTab-root": {
              minHeight: 34,
              borderRadius: 1.5,
              fontWeight: 600,
              textTransform: "none",
            },
            "& .Mui-selected": {
              bgcolor: "background.paper",
              boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
            },
          }}
        >
          <Tab label="Login" />
          <Tab label="Sign Up" />
        </Tabs>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          {isSignup ? (
            <>
              <Typography
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
              >
                Choose Your Role
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 1.5,
                }}
              >
                {ROLE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const selected = inputs.role === option.value;
                  return (
                    <Paper
                      key={option.value}
                      elevation={0}
                      onClick={() =>
                        setInputs((prev) => ({ ...prev, role: option.value }))
                      }
                      sx={{
                        p: 1.8,
                        borderRadius: 2.5,
                        border: 2,
                        borderColor: selected ? "primary.main" : "divider",
                        bgcolor: selected ? "action.selected" : "transparent",
                        cursor: "pointer",
                        transition: "border-color 0.15s ease, background-color 0.15s ease",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                        <Icon
                          fontSize="small"
                          color={selected ? "primary" : "action"}
                        />
                        <Typography variant="subtitle2" fontWeight={700}>
                          {option.label}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {option.description}
                      </Typography>
                    </Paper>
                  );
                })}
              </Box>

              <Typography
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                sx={{
                  mt: 0.5,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Required Details
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField
                  label="Full Name"
                  name="name"
                  onChange={handleChange}
                  value={inputs.name}
                  placeholder="Jane Doe"
                  fullWidth
                  required
                />
                <TextField
                  label="Email Address"
                  name="email"
                  type="email"
                  onChange={handleChange}
                  value={inputs.email}
                  placeholder="you@example.com"
                  fullWidth
                  required
                />
                <TextField
                  label="Password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  onChange={handleChange}
                  value={inputs.password}
                  placeholder="Min 6 characters"
                  fullWidth
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          aria-label="toggle password visibility"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <TextField
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  onChange={handleChange}
                  value={inputs.confirmPassword}
                  placeholder="Re-enter password"
                  fullWidth
                  required
                />
              </Box>

              <Divider sx={{ my: 1 }} />

              <Typography
                variant="caption"
                fontWeight={700}
                color="text.secondary"
                sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
              >
                Optional Profile Details
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                }}
              >
                <TextField
                  label="Username (optional)"
                  name="username"
                  onChange={handleChange}
                  value={inputs.username}
                  placeholder="janedoe"
                  fullWidth
                />
                <TextField
                  label="Location (optional)"
                  name="location"
                  onChange={handleChange}
                  value={inputs.location}
                  placeholder="City, Country"
                  fullWidth
                />
                <TextField
                  label="Avatar Image URL (optional)"
                  name="avatar"
                  onChange={handleChange}
                  value={inputs.avatar}
                  placeholder="https://example.com/avatar.jpg"
                  fullWidth
                  InputProps={{
                    endAdornment: inputs.avatar.trim() ? (
                      <InputAdornment position="end">
                        <Avatar
                          src={!avatarError ? inputs.avatar.trim() : undefined}
                          imgProps={{
                            referrerPolicy: "no-referrer",
                            onError: () => setAvatarError(true),
                          }}
                          sx={{ width: 28, height: 28, fontSize: "0.75rem" }}
                        >
                          {inputs.name ? inputs.name.charAt(0).toUpperCase() : "U"}
                        </Avatar>
                      </InputAdornment>
                    ) : null,
                  }}
                />
                <TextField
                  label="Website / Portfolio (optional)"
                  name="website"
                  onChange={handleChange}
                  value={inputs.website}
                  placeholder="https://yourwebsite.com"
                  fullWidth
                />
              </Box>

              <TextField
                label="Bio / About (optional)"
                name="bio"
                onChange={handleChange}
                value={inputs.bio}
                placeholder="Tell readers a bit about yourself..."
                multiline
                rows={2}
                fullWidth
              />
            </>
          ) : (
            <>
              <TextField
                label="Email Address"
                name="email"
                type="email"
                onChange={handleChange}
                value={inputs.email}
                placeholder="you@example.com"
                fullWidth
                required
              />
              <TextField
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                onChange={handleChange}
                value={inputs.password}
                placeholder="Enter password"
                fullWidth
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        aria-label="toggle password visibility"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </>
          )}

          <Button
            type="submit"
            variant="contained"
            size="large"
            disableElevation
            disabled={loading}
            sx={{ mt: 1, py: 1.3, borderRadius: 2, fontSize: "1rem" }}
          >
            {loading ? (
              <CircularProgress size={22} color="inherit" />
            ) : isSignup ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </Button>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center", mt: 3 }}
        >
          {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
          <Button
            size="small"
            onClick={() => {
              setIsSignup(!isSignup);
              setError("");
            }}
            sx={{ fontWeight: 700, p: 0, minWidth: "auto", verticalAlign: "baseline" }}
          >
            {isSignup ? "Login" : "Sign Up"}
          </Button>
        </Typography>
      </Paper>
    </Container>
  );
};

export default Login;
