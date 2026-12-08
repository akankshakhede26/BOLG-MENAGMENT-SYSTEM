import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import config from "../config";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CreateOutlinedIcon from "@mui/icons-material/CreateOutlined";
import placeholderImg from "../placeholder.jpg";
import { useCategories } from "../utils/useCategories";
import { authActions } from "../store";

const AddBlogs = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const role = useSelector((state) => state.auth.role);
  const categories = useCategories();
  const userId = localStorage.getItem("userId");
  const [inputs, setInputs] = useState({
    title: "",
    summary: "",
    description: "",
    imageURL: "",
    category: "General",
    tags: "",
    readTime: "",
    status: "published",
  });
  const [previewSrc, setPreviewSrc] = useState(placeholderImg);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const trimmed = inputs.imageURL.trim();
    setPreviewSrc(trimmed || placeholderImg);
  }, [inputs.imageURL]);

  const handleChange = (e) => {
    setInputs((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const parsedTags = inputs.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const sendRequest = async () => {
    const res = await axios.post(`${config.BASE_URL}/api/blogs/add`, {
      title: inputs.title.trim(),
      summary: inputs.summary.trim(),
      desc: inputs.description.trim(),
      img: inputs.imageURL.trim() === "" ? placeholderImg : inputs.imageURL.trim(),
      category: inputs.category,
      tags: parsedTags,
      readTime: inputs.readTime.trim(),
      status: inputs.status,
      user: localStorage.getItem("userId"),
    });
    return res.data?.data ?? res.data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setError("Please log in before posting a blog.");
      return;
    }

    setLoading(true);
    try {
      await sendRequest();
      navigate(inputs.status === "draft" ? "/myBlogs" : "/blogs");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to create blog.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgradeToWriter = async () => {
    if (!userId) return;
    try {
      await axios.put(`${config.BASE_URL}/api/users/${userId}`, {
        role: "writer",
      });
      dispatch(authActions.setRole("writer"));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to switch role.");
    }
  };

  if (userId && role !== "writer") {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: 3,
            border: 1,
            borderColor: "divider",
          }}
        >
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Writer Role Required
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            You are currently signed in as a Reader. Switch to a Writer role to publish and manage your own blogs.
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Button variant="outlined" onClick={() => navigate("/blogs")}>
              Browse Blogs
            </Button>
            <Button
              variant="contained"
              disableElevation
              startIcon={<CreateOutlinedIcon />}
              onClick={handleUpgradeToWriter}
            >
              Switch to Writer
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        Back
      </Button>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          border: 1,
          borderColor: "divider",
          boxShadow: "0 12px 32px rgba(15, 23, 42, 0.06)",
        }}
      >
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Write a New Blog
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Complete the required blog fields and optional metadata like category, tags, and status.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
        >
          <Typography
            variant="caption"
            fontWeight={700}
            color="text.secondary"
            sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
          >
            Core Content (Required)
          </Typography>

          <TextField
            label="Blog Title"
            name="title"
            onChange={handleChange}
            value={inputs.title}
            placeholder="Give your blog a clear, engaging title"
            fullWidth
            required
          />

          <TextField
            label="Content / Description"
            name="description"
            onChange={handleChange}
            value={inputs.description}
            placeholder="Write your full blog content..."
            multiline
            rows={7}
            fullWidth
            required
          />

          <Divider sx={{ my: 0.5 }} />

          <Typography
            variant="caption"
            fontWeight={700}
            color="text.secondary"
            sx={{ textTransform: "uppercase", letterSpacing: "0.06em" }}
          >
            Optional Details & Publishing Options
          </Typography>

          <TextField
            label="Short Summary / Excerpt (optional)"
            name="summary"
            onChange={handleChange}
            value={inputs.summary}
            placeholder="A brief 1-2 sentence teaser shown on the blog card"
            multiline
            rows={2}
            fullWidth
          />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
              gap: 2,
            }}
          >
            <TextField
              select
              label="Category"
              name="category"
              value={inputs.category}
              onChange={handleChange}
              fullWidth
            >
              {categories.map((cat) => {
                const catName = typeof cat === "string" ? cat : cat.name;
                const handleUpgradeToWriter = async () => {
    if (!userId) return;
    try {
      await axios.put(`${config.BASE_URL}/api/users/${userId}`, {
        role: "writer",
      });
      dispatch(authActions.setRole("writer"));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to switch role.");
    }
  };

  if (userId && role !== "writer") {
    return (
      <Container maxWidth="sm" sx={{ py: 6 }}>
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: "center",
            borderRadius: 3,
            border: 1,
            borderColor: "divider",
          }}
        >
          <Typography variant="h5" fontWeight={700} gutterBottom>
            Writer Role Required
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            You are currently signed in as a Reader. Switch to a Writer role to publish and manage your own blogs.
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center">
            <Button variant="outlined" onClick={() => navigate("/blogs")}>
              Browse Blogs
            </Button>
            <Button
              variant="contained"
              disableElevation
              startIcon={<CreateOutlinedIcon />}
              onClick={handleUpgradeToWriter}
            >
              Switch to Writer
            </Button>
          </Stack>
        </Paper>
      </Container>
    );
  }

  return (
                  <MenuItem key={cat._id || catName} value={catName}>
                    {catName}
                  </MenuItem>
                );
              })}
            </TextField>

            <TextField
              label="Reading Time (optional)"
              name="readTime"
              value={inputs.readTime}
              onChange={handleChange}
              placeholder="Auto-calculated if blank"
              fullWidth
            />

            <TextField
              select
              label="Visibility Status"
              name="status"
              value={inputs.status}
              onChange={handleChange}
              fullWidth
            >
              <MenuItem value="published">Published (Public)</MenuItem>
              <MenuItem value="draft">Draft (Only in My Blogs)</MenuItem>
            </TextField>
          </Box>

          <Box>
            <TextField
              label="Tags (optional, comma-separated)"
              name="tags"
              value={inputs.tags}
              onChange={handleChange}
              placeholder="react, mern, webdev"
              fullWidth
            />
            {parsedTags.length > 0 && (
              <Stack direction="row" flexWrap="wrap" gap={0.8} mt={1}>
                {parsedTags.map((tag, idx) => (
                  <Chip key={`${tag}-${idx}`} label={`#${tag}`} size="small" />
                ))}
              </Stack>
            )}
          </Box>

          <TextField
            label="Cover Image URL (optional)"
            name="imageURL"
            onChange={handleChange}
            value={inputs.imageURL}
            placeholder="https://example.com/cover.jpg"
            helperText="Leave blank to use the default cover image."
            fullWidth
          />

          <Box>
            <Typography variant="caption" color="text.secondary" display="block" mb={1}>
              Cover Preview
            </Typography>
            <Box
              sx={{
                width: "100%",
                maxHeight: 260,
                aspectRatio: "16 / 9",
                borderRadius: 2,
                overflow: "hidden",
                border: 1,
                borderColor: "divider",
                bgcolor: "action.hover",
              }}
            >
              <Box
                component="img"
                src={previewSrc}
                alt="Cover preview"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (previewSrc !== placeholderImg) {
                    setPreviewSrc(placeholderImg);
                  }
                }}
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </Box>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 1 }}>
            <Button variant="outlined" onClick={() => navigate("/blogs")} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disableElevation
              size="large"
              disabled={loading}
              sx={{ px: 4 }}
            >
              {loading ? (
                <CircularProgress size={22} color="inherit" />
              ) : inputs.status === "draft" ? (
                "Save Draft"
              ) : (
                "Publish Blog"
              )}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default AddBlogs;
