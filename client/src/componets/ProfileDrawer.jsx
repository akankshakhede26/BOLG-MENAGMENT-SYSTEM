import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Link as MuiLink,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import CreateOutlinedIcon from "@mui/icons-material/CreateOutlined";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { authActions, setDarkmode } from "../store";
import config from "../config";

const ProfileDrawer = ({ open, onClose, onProfileUpdated }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isDark = useSelector((state) => state.theme.isDarkmode);
  const userId = localStorage.getItem("userId");

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [form, setForm] = useState({
    name: "",
    username: "",
    role: "reader",
    bio: "",
    avatar: "",
    location: "",
    website: "",
  });

  useEffect(() => {
    if (!open || !userId) return;
    let active = true;

    const loadProfile = async () => {
      setLoading(true);
      setError("");
      setSuccess("");
      try {
        const res = await axios.get(`${config.BASE_URL}/api/users/${userId}`);
        const fetched = res.data?.data?.user ?? res.data?.user;
        if (active && fetched) {
          setUser(fetched);
          setAvatarFailed(false);
          dispatch(authActions.setRole(fetched.role || "reader"));
          const savedIds = Array.isArray(fetched.savedBlogs)
            ? fetched.savedBlogs.map((b) => (typeof b === "object" ? b._id : b))
            : [];
          dispatch(authActions.setSavedBlogs(savedIds));
          setForm({
            name: fetched.name || "",
            username: fetched.username || "",
            role: fetched.role || "reader",
            bio: fetched.bio || "",
            avatar: fetched.avatar || "",
            location: fetched.location || "",
            website: fetched.website || "",
          });
        }
      } catch (err) {
        if (active) {
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Failed to load profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, [open, userId, dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "avatar") setAvatarFailed(false);
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await axios.put(`${config.BASE_URL}/api/users/${userId}`, form);
      const updated = res.data?.data?.user ?? res.data?.user;
      if (updated) {
        setUser(updated);
        dispatch(authActions.setRole(updated.role || "reader"));
        onProfileUpdated?.(updated);
      }
      setEditing(false);
      setSuccess("Profile updated.");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleQuickRoleSwitch = async (nextRole) => {
    setError("");
    setSuccess("");
    try {
      const res = await axios.put(`${config.BASE_URL}/api/users/${userId}`, {
        role: nextRole,
      });
      const updated = res.data?.data?.user ?? res.data?.user;
      if (updated) {
        setUser(updated);
        setForm((prev) => ({ ...prev, role: updated.role || nextRole }));
        dispatch(authActions.setRole(updated.role || nextRole));
        onProfileUpdated?.(updated);
        setSuccess(
          nextRole === "writer"
            ? "Switched to Writer role — you can now publish blogs!"
            : "Switched to Reader role."
        );
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to switch role.");
    }
  };

  const handleNavigate = (path) => {
    onClose();
    navigate(path);
  };

  const handleLogout = () => {
    dispatch(authActions.logout());
    onClose();
    navigate("/login");
  };

  const handleDarkToggle = () => {
    const next = !isDark;
    localStorage.setItem("isDarkMode", JSON.stringify(next));
    dispatch(setDarkmode(next));
  };

  const displayAvatar = !avatarFailed && (editing ? form.avatar : user?.avatar);
  const currentRole = user?.role || "reader";
  const isWriter = currentRole === "writer";
  const savedBlogsList = Array.isArray(user?.savedBlogs)
    ? user.savedBlogs.filter((b) => b && typeof b === "object")
    : [];

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 410 },
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      {/* Top Bar */}
      <Box
        sx={{
          px: 3,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Typography variant="h6" fontWeight={700}>
          Profile
        </Typography>
        <IconButton onClick={onClose} size="small" aria-label="Close profile drawer">
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Body */}
      <Box sx={{ flex: 1, overflowY: "auto", p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
            {success}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ py: 6, textAlign: "center" }}>
            <CircularProgress size={32} />
          </Box>
        ) : editing ? (
          <Box
            component="form"
            onSubmit={handleSave}
            sx={{ display: "flex", flexDirection: "column", gap: 2 }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
              <Avatar
                src={displayAvatar || undefined}
                imgProps={{
                  referrerPolicy: "no-referrer",
                  onError: () => setAvatarFailed(true),
                }}
                sx={{
                  width: 56,
                  height: 56,
                  bgcolor: "primary.main",
                  fontWeight: 700,
                }}
              >
                {form.name ? form.name.charAt(0).toUpperCase() : "U"}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  Edit Profile
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Update your public profile and role
                </Typography>
              </Box>
            </Box>

            <TextField
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              size="small"
              fullWidth
              required
            />
            <TextField
              select
              label="Account Role"
              name="role"
              value={form.role}
              onChange={handleChange}
              size="small"
              fullWidth
            >
              <MenuItem value="reader">Reader (Browse, Like & Bookmark)</MenuItem>
              <MenuItem value="writer">Writer (Publish, Edit & Manage Blogs)</MenuItem>
            </TextField>
            <TextField
              label="Username (optional)"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. janedoe"
              size="small"
              fullWidth
            />
            <TextField
              label="Avatar Image URL (optional)"
              name="avatar"
              value={form.avatar}
              onChange={handleChange}
              placeholder="https://example.com/avatar.jpg"
              size="small"
              fullWidth
            />
            <TextField
              label="Bio (optional)"
              name="bio"
              value={form.bio}
              onChange={handleChange}
              placeholder="Tell readers a bit about yourself..."
              multiline
              rows={3}
              size="small"
              fullWidth
            />
            <TextField
              label="Location (optional)"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="City, Country"
              size="small"
              fullWidth
            />
            <TextField
              label="Website / Portfolio (optional)"
              name="website"
              value={form.website}
              onChange={handleChange}
              placeholder="https://yourwebsite.com"
              size="small"
              fullWidth
            />

            <Box sx={{ display: "flex", gap: 1.5, mt: 1 }}>
              <Button
                variant="outlined"
                fullWidth
                disabled={saving}
                onClick={() => {
                  setEditing(false);
                  setError("");
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disableElevation
                fullWidth
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </Button>
            </Box>
          </Box>
        ) : (
          <Stack spacing={2.5}>
            {/* User Header */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Avatar
                src={displayAvatar || undefined}
                imgProps={{
                  referrerPolicy: "no-referrer",
                  onError: () => setAvatarFailed(true),
                }}
                sx={{
                  width: 64,
                  height: 64,
                  fontSize: "1.4rem",
                  fontWeight: 700,
                  bgcolor: "primary.main",
                }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
              </Avatar>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                  <Typography variant="h6" fontWeight={700} noWrap>
                    {user?.name || "User"}
                  </Typography>
                  <Chip
                    icon={
                      isWriter ? (
                        <CreateOutlinedIcon sx={{ fontSize: 14 }} />
                      ) : (
                        <AutoStoriesOutlinedIcon sx={{ fontSize: 14 }} />
                      )
                    }
                    label={isWriter ? "Writer" : "Reader"}
                    size="small"
                    color={isWriter ? "primary" : "default"}
                    sx={{ height: 22, fontSize: "0.72rem", fontWeight: 700 }}
                  />
                </Stack>
                {user?.username && (
                  <Typography variant="body2" color="primary" fontWeight={600} noWrap>
                    @{user.username}
                  </Typography>
                )}
                <Typography variant="caption" color="text.secondary" noWrap display="block">
                  {user?.email}
                </Typography>
              </Box>
              <IconButton
                onClick={() => {
                  setEditing(true);
                  setSuccess("");
                }}
                size="small"
                sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}
                aria-label="Edit profile"
              >
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Box>

            {/* Bio & Meta */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: "action.hover",
              }}
            >
              <Typography
                variant="body2"
                color={user?.bio ? "text.primary" : "text.secondary"}
                sx={{ lineHeight: 1.6 }}
              >
                {user?.bio || "No bio added yet. Click edit to introduce yourself."}
              </Typography>

              {(user?.location || user?.website) && (
                <Stack direction="row" flexWrap="wrap" gap={1} mt={1.5}>
                  {user.location && (
                    <Chip
                      icon={<LocationOnOutlinedIcon />}
                      label={user.location}
                      size="small"
                      variant="outlined"
                    />
                  )}
                  {user.website && (
                    <Chip
                      icon={<LanguageOutlinedIcon />}
                      label={
                        <MuiLink
                          href={
                            user.website.startsWith("http")
                              ? user.website
                              : `https://${user.website}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          underline="hover"
                          color="inherit"
                        >
                          Website
                        </MuiLink>
                      }
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Stack>
              )}
            </Paper>

            {/* Stats */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 1.5,
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Published Blogs
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {user?.blogs?.length ?? 0}
                </Typography>
              </Paper>

              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: 1,
                  borderColor: "divider",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Saved Bookmarks
                </Typography>
                <Typography variant="h5" fontWeight={700}>
                  {user?.savedBlogs?.length ?? 0}
                </Typography>
              </Paper>
            </Box>

            {/* Quick Actions based on Role */}
            <Stack spacing={1.2}>
              {isWriter ? (
                <>
                  <Button
                    variant="contained"
                    disableElevation
                    fullWidth
                    startIcon={<AddCircleOutlineIcon />}
                    onClick={() => handleNavigate("/blogs/add")}
                  >
                    Write a New Blog
                  </Button>
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<ArticleOutlinedIcon />}
                    onClick={() => handleNavigate("/myBlogs")}
                  >
                    Manage My Blogs
                  </Button>
                </>
              ) : (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    border: 1,
                    borderColor: "divider",
                    bgcolor: "action.hover",
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Reader Mode
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
                    Want to write and publish your own articles? Switch to a Writer profile anytime.
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    disableElevation
                    startIcon={<CreateOutlinedIcon />}
                    onClick={() => handleQuickRoleSwitch("writer")}
                  >
                    Become a Writer
                  </Button>
                </Paper>
              )}

              <Button
                variant="outlined"
                fullWidth
                startIcon={<EditOutlinedIcon />}
                onClick={() => {
                  setEditing(true);
                  setSuccess("");
                }}
              >
                Edit Profile & Role
              </Button>
            </Stack>

            {/* Saved Bookmarks preview */}
            {savedBlogsList.length > 0 && (
              <>
                <Divider />
                <Box>
                  <Stack direction="row" alignItems="center" spacing={0.8} mb={1.2}>
                    <BookmarkBorderOutlinedIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle2" fontWeight={700}>
                      Saved Blogs ({savedBlogsList.length})
                    </Typography>
                  </Stack>
                  <Stack spacing={1}>
                    {savedBlogsList.slice(0, 4).map((b) => (
                      <Paper
                        key={b._id}
                        elevation={0}
                        onClick={() => handleNavigate(`/blogs/${b._id}`)}
                        sx={{
                          p: 1.2,
                          borderRadius: 2,
                          border: 1,
                          borderColor: "divider",
                          cursor: "pointer",
                          "&:hover": { bgcolor: "action.hover" },
                        }}
                      >
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {b.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                          {b.category || "General"} • {b.user?.name || "Author"}
                        </Typography>
                      </Paper>
                    ))}
                  </Stack>
                </Box>
              </>
            )}
          </Stack>
        )}
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2.5, borderTop: 1, borderColor: "divider" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <DarkModeOutlinedIcon fontSize="small" color="action" />
            <Typography variant="body2" fontWeight={500}>
              Dark Mode
            </Typography>
          </Box>
          <Switch checked={isDark} onChange={handleDarkToggle} />
        </Box>

        <Button
          variant="outlined"
          color="error"
          fullWidth
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </Box>
    </Drawer>
  );
};

export default ProfileDrawer;
