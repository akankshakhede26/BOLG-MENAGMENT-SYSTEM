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
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import config from "../config";
import placeholderImg from "../placeholder.jpg";
import { useCategories } from "../utils/useCategories";

const BlogDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const categories = useCategories();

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
  const [blog, setBlog] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(placeholderImg);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${config.BASE_URL}/api/blogs/${id}`);
      const payload = res.data?.data ?? res.data;
      const fetchedBlog = payload?.blog;
      if (fetchedBlog) {
        setBlog(fetchedBlog);
        setInputs({
          title: fetchedBlog.title || "",
          summary: fetchedBlog.summary || "",
          description: fetchedBlog.desc ?? fetchedBlog.description ?? "",
          imageURL: fetchedBlog.img ?? fetchedBlog.image ?? "",
          category: fetchedBlog.category || "General",
          tags: Array.isArray(fetchedBlog.tags)
            ? fetchedBlog.tags.join(", ")
            : "",
          readTime: fetchedBlog.readTime || "",
          status: fetchedBlog.status || "published",
        });
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch blog details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const parsedTags = inputs.tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const sendRequest = async () => {
    const res = await axios.put(`${config.BASE_URL}/api/blogs/update/${id}`, {
      title: inputs.title.trim(),
      summary: inputs.summary.trim(),
      desc: inputs.description.trim(),
      img: inputs.imageURL.trim() === "" ? placeholderImg : inputs.imageURL.trim(),
      category: inputs.category,
      tags: parsedTags,
      readTime: inputs.readTime.trim(),
      status: inputs.status,
    });
    return res.data?.data ?? res.data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await sendRequest();
      navigate("/myBlogs");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update blog."
      );
    } finally {
      setSaving(false);
    }
  };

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
          Update Blog
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Edit your blog content, category, tags, visibility, or cover image.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Skeleton height={56} />
            <Skeleton height={160} />
            <Skeleton height={56} />
          </Box>
        ) : blog ? (
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
          >
            <TextField
              label="Blog Title"
              name="title"
              onChange={handleChange}
              value={inputs.title}
              fullWidth
              required
            />
            <TextField
              label="Content / Description"
              name="description"
              onChange={handleChange}
              value={inputs.description}
              multiline
              rows={7}
              fullWidth
              required
            />

            <Divider sx={{ my: 0.5 }} />

            <TextField
              label="Short Summary / Excerpt (optional)"
              name="summary"
              onChange={handleChange}
              value={inputs.summary}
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
              <Button variant="outlined" onClick={() => navigate("/myBlogs")} disabled={saving}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disableElevation
                size="large"
                disabled={saving}
                sx={{ px: 4 }}
              >
                {saving ? <CircularProgress size={22} color="inherit" /> : "Save Changes"}
              </Button>
            </Box>
          </Box>
        ) : (
          <Typography color="text.secondary">Blog not found.</Typography>
        )}
      </Paper>
    </Container>
  );
};

export default BlogDetail;
