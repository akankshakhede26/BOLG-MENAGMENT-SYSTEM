import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Link as MuiLink,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import ModeEditOutlineOutlinedIcon from "@mui/icons-material/ModeEditOutlineOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import config from "../config";
import placeholderImg from "../placeholder.jpg";
import { authActions } from "../store";
import { formatEditorialDate } from "../utils/dateUtils";
import { copyToClipboard, triggerBrowserShare } from "../utils/shareUtils";
import Blog from "./Blog";

const BlogView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const savedBlogIds = useSelector((state) => state.auth.savedBlogIds);
  const currentUserId = localStorage.getItem("userId");

  const [blog, setBlog] = useState(null);
  const [relatedBlogs, setRelatedBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgSrc, setImgSrc] = useState(placeholderImg);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [likeIds, setLikeIds] = useState([]);
  const [copied, setCopied] = useState(false);
  const [shareAnchorEl, setShareAnchorEl] = useState(null);
  const [snackbarMsg, setSnackbarMsg] = useState("");
  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadBlog = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${config.BASE_URL}/api/blogs/${id}`);
      const fetched = res.data?.data?.blog ?? res.data?.blog;
      if (!fetched) {
        setError("Blog not found.");
        setBlog(null);
        return;
      }
      setBlog(fetched);
      setImgSrc(fetched.img?.trim() ? fetched.img : placeholderImg);
      setAvatarFailed(false);
      setLikeIds(
        Array.isArray(fetched.likes)
          ? fetched.likes.map((l) => (typeof l === "object" ? l._id : String(l)))
          : []
      );

      const categoryName = fetched.categoryId?.name || fetched.category || "General";
      try {
        const relRes = await axios.get(`${config.BASE_URL}/api/blogs`, {
          params: { category: categoryName, limit: 4, page: 1 },
        });
        const relList = relRes.data?.data?.blogs ?? [];
        setRelatedBlogs(
          relList.filter((item) => item._id !== fetched._id).slice(0, 3)
        );
      } catch {
        setRelatedBlogs([]);
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load blog."
      );
      setBlog(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    loadBlog();
  }, [loadBlog]);

  const handleToggleLike = async () => {
    if (!currentUserId) {
      navigate("/login");
      return;
    }
    try {
      const res = await axios.post(`${config.BASE_URL}/api/blogs/${id}/like`, {
        userId: currentUserId,
      });
      const updatedLikes = res.data?.data?.likes;
      if (Array.isArray(updatedLikes)) {
        setLikeIds(updatedLikes.map((l) => String(l)));
      }
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const handleToggleSave = async () => {
    if (!currentUserId) {
      navigate("/login");
      return;
    }
    try {
      const res = await axios.post(
        `${config.BASE_URL}/api/users/${currentUserId}/save/${id}`
      );
      const updatedSaved = res.data?.data?.savedBlogs;
      if (Array.isArray(updatedSaved)) {
        dispatch(authActions.setSavedBlogs(updatedSaved.map((b) => String(b))));
      }
    } catch (err) {
      console.error("Failed to toggle bookmark:", err);
    }
  };

  const handleCopyLink = async () => {
    try {
      await copyToClipboard(window.location.href);
      setCopied(true);
      setSnackbarMsg("Blog link copied to clipboard");
      setShareAnchorEl(null);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleShareClick = async (e) => {
    const anchor = e.currentTarget;
    const result = await triggerBrowserShare({
      title: blog?.title,
      text: blog?.summary || blog?.title,
      url: window.location.href,
    });
    if (result.status === "shared") {
      setSnackbarMsg("Shared successfully");
    } else if (result.status === "fallback") {
      setShareAnchorEl(anchor);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axios.delete(`${config.BASE_URL}/api/blogs/${id}`);
      setOpenConfirm(false);
      navigate("/blogs");
    } catch (err) {
      console.error("Failed to delete blog:", err);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Skeleton width={120} height={36} sx={{ mb: 3 }} />
        <Skeleton width="35%" height={28} sx={{ mb: 1.5 }} />
        <Skeleton width="90%" height={52} />
        <Skeleton width="70%" height={52} sx={{ mb: 3 }} />
        <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 3, mb: 4 }} />
        <Skeleton width="100%" height={24} />
        <Skeleton width="95%" height={24} />
        <Skeleton width="88%" height={24} />
      </Container>
    );
  }

  if (error || !blog) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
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
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {error || "Blog not found."}
          </Alert>
          <Button
            variant="contained"
            disableElevation
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/blogs")}
          >
            Back to Explore Blogs
          </Button>
        </Paper>
      </Container>
    );
  }

  const authorObj = typeof blog.user === "object" ? blog.user : null;
  const authorId = authorObj?._id ?? blog.user;
  const authorName = authorObj?.name || "Unknown Author";
  const authorAvatar = authorObj?.avatar || "";
  const isUser = Boolean(currentUserId && authorId && currentUserId === authorId);
  const isLiked = Boolean(currentUserId && likeIds.includes(currentUserId));
  const isSaved = Boolean(id && savedBlogIds.includes(id));

  const categoryName = blog.categoryId?.name || blog.category || "General";
  const categoryColor =
    typeof blog.categoryId === "object" ? blog.categoryId?.color : "";
  const tagList = Array.isArray(blog.tags) ? blog.tags.filter(Boolean) : [];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 5 } }}>
      <Box sx={{ maxWidth: 860, mx: "auto" }}>
        {/* Top Back & Meta Row */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
            mb: 3,
          }}
        >
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/blogs")}
            color="inherit"
          >
            All Blogs
          </Button>

          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={categoryName}
              size="small"
              sx={{
                bgcolor: categoryColor || "primary.main",
                color: "#fff",
                fontWeight: 600,
              }}
            />
            {blog.status === "draft" && (
              <Chip label="Draft" size="small" color="warning" />
            )}
            {blog.readTime && (
              <Chip
                icon={<AccessTimeOutlinedIcon />}
                label={blog.readTime}
                size="small"
                variant="outlined"
              />
            )}
          </Stack>
        </Box>

        {/* Article Title & Summary */}
        <Typography
          variant="h2"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "1.85rem", sm: "2.5rem", md: "2.85rem" },
            lineHeight: 1.18,
            letterSpacing: "-0.03em",
            mb: 2,
          }}
        >
          {blog.title}
        </Typography>

        {blog.summary && (
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              fontWeight: 400,
              fontSize: { xs: "1.05rem", sm: "1.2rem" },
              lineHeight: 1.6,
              mb: 3,
            }}
          >
            {blog.summary}
          </Typography>
        )}

        {/* Author & Action Bar */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
            py: 2,
            mb: 3.5,
            borderTop: 1,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar
              src={!avatarFailed && authorAvatar ? authorAvatar : undefined}
              imgProps={{
                referrerPolicy: "no-referrer",
                onError: () => setAvatarFailed(true),
              }}
              sx={{
                width: 44,
                height: 44,
                bgcolor: "primary.main",
                fontWeight: 700,
              }}
            >
              {authorName.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="subtitle1" fontWeight={700}>
                  {authorName}
                </Typography>
                {authorObj?.username && (
                  <Typography variant="caption" color="primary" fontWeight={600}>
                    @{authorObj.username}
                  </Typography>
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Published on {formatEditorialDate(blog.date, true)}
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Button
              size="small"
              variant={isLiked ? "contained" : "outlined"}
              color={isLiked ? "error" : "inherit"}
              disableElevation
              onClick={handleToggleLike}
              startIcon={isLiked ? <FavoriteIcon /> : <FavoriteBorderIcon />}
              sx={{ borderRadius: 2 }}
            >
              {likeIds.length}
            </Button>

            <Button
              size="small"
              variant={isSaved ? "contained" : "outlined"}
              color={isSaved ? "primary" : "inherit"}
              disableElevation
              onClick={handleToggleSave}
              startIcon={isSaved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
              sx={{ borderRadius: 2 }}
            >
              {isSaved ? "Saved" : "Save"}
            </Button>

            <Tooltip title={copied ? "Link copied!" : "Share blog"}>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                onClick={handleShareClick}
                startIcon={
                  copied ? (
                    <CheckIcon fontSize="small" color="success" />
                  ) : (
                    <ShareOutlinedIcon fontSize="small" />
                  )
                }
                sx={{ borderRadius: 2, borderColor: "divider" }}
              >
                Share
              </Button>
            </Tooltip>

            {isUser && (
              <>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<ModeEditOutlineOutlinedIcon />}
                  onClick={() => navigate(`/myBlogs/${blog._id}`)}
                  sx={{ borderRadius: 2 }}
                >
                  Edit
                </Button>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => setOpenConfirm(true)}
                  sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </>
            )}
          </Stack>
        </Box>

        {/* Hero Cover Image */}
        <Box
          sx={{
            width: "100%",
            aspectRatio: "16 / 9",
            maxHeight: 480,
            borderRadius: 3,
            overflow: "hidden",
            bgcolor: "action.hover",
            mb: 4.5,
          }}
        >
          <Box
            component="img"
            src={imgSrc}
            alt={blog.title}
            referrerPolicy="no-referrer"
            onError={() => {
              if (imgSrc !== placeholderImg) {
                setImgSrc(placeholderImg);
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

        {/* Full Article Body */}
        <Box sx={{ maxWidth: 740, mx: "auto" }}>
          <Typography
            variant="body1"
            sx={{
              fontSize: { xs: "1.02rem", sm: "1.125rem" },
              lineHeight: 1.85,
              whiteSpace: "pre-line",
              color: "text.primary",
            }}
          >
            {blog.desc}
          </Typography>

          {/* Tags */}
          {tagList.length > 0 && (
            <Stack direction="row" flexWrap="wrap" gap={1} mt={4}>
              {tagList.map((tag, idx) => (
                <Chip
                  key={`${tag}-${idx}`}
                  label={`#${tag}`}
                  size="small"
                  variant="outlined"
                />
              ))}
            </Stack>
          )}

          {/* Author Bio Card */}
          {authorObj && (
            <Paper
              elevation={0}
              sx={{
                mt: 5,
                p: 3,
                borderRadius: 3,
                border: 1,
                borderColor: "divider",
                bgcolor: "action.hover",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 2,
                  alignItems: { xs: "flex-start", sm: "center" },
                }}
              >
                <Avatar
                  src={!avatarFailed && authorAvatar ? authorAvatar : undefined}
                  imgProps={{
                    referrerPolicy: "no-referrer",
                    onError: () => setAvatarFailed(true),
                  }}
                  sx={{
                    width: 60,
                    height: 60,
                    bgcolor: "primary.main",
                    fontWeight: 700,
                    fontSize: "1.25rem",
                  }}
                >
                  {authorName.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                    <Typography variant="subtitle1" fontWeight={700}>
                      Written by {authorName}
                    </Typography>
                    <Chip
                      label={authorObj.role === "writer" ? "Writer" : "Reader"}
                      size="small"
                      color="primary"
                      sx={{ height: 20, fontSize: "0.7rem" }}
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" mb={1.5}>
                    {authorObj.bio || "Author on BlogsApp."}
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {authorObj.location && (
                      <Chip
                        icon={<LocationOnOutlinedIcon />}
                        label={authorObj.location}
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {authorObj.website && (
                      <Chip
                        icon={<LanguageOutlinedIcon />}
                        label={
                          <MuiLink
                            href={
                              authorObj.website.startsWith("http")
                                ? authorObj.website
                                : `https://${authorObj.website}`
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
                </Box>
              </Box>
            </Paper>
          )}
        </Box>
      </Box>

      {/* Related Posts */}
      {relatedBlogs.length > 0 && (
        <Box sx={{ mt: 7 }}>
          <Divider sx={{ mb: 4 }} />
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 3,
            }}
          >
            <Typography variant="h5" fontWeight={700} letterSpacing="-0.02em">
              More in {categoryName}
            </Typography>
            <Button onClick={() => navigate("/blogs")}>View all posts</Button>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 3.5,
            }}
          >
            {relatedBlogs.map((rel) => {
              const relUserId =
                typeof rel.user === "object" ? rel.user?._id : rel.user;
              const relUserName =
                typeof rel.user === "object" ? rel.user?.name : "Unknown";
              const relUserAvatar =
                typeof rel.user === "object" ? rel.user?.avatar : "";
              const relCatColor =
                typeof rel.categoryId === "object" ? rel.categoryId?.color : "";
              return (
                <Blog
                  key={rel._id}
                  id={rel._id}
                  isUser={Boolean(
                    currentUserId && relUserId && currentUserId === relUserId
                  )}
                  title={rel.title}
                  summary={rel.summary}
                  desc={rel.desc}
                  img={rel.img}
                  category={rel.categoryId?.name || rel.category || "General"}
                  categoryColor={relCatColor}
                  tags={rel.tags}
                  readTime={rel.readTime}
                  status={rel.status}
                  likes={rel.likes}
                  user={relUserName}
                  userAvatar={relUserAvatar}
                  authorObj={typeof rel.user === "object" ? rel.user : null}
                  rawDate={rel.date}
                  date={rel.date ? formatEditorialDate(rel.date) : ""}
                  onDelete={loadBlog}
                />
              );
            })}
          </Box>
        </Box>
      )}

      {/* Delete Confirmation */}
      <Dialog
        open={openConfirm}
        onClose={() => !deleting && setOpenConfirm(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle fontWeight={700}>Delete Blog?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to delete &quot;{blog.title}&quot;? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button disabled={deleting} onClick={() => setOpenConfirm(false)}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            disableElevation
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Fallback Share Menu (when navigator.share is unavailable) */}
      <Menu
        anchorEl={shareAnchorEl}
        open={Boolean(shareAnchorEl)}
        onClose={() => setShareAnchorEl(null)}
        PaperProps={{ sx: { borderRadius: 2, minWidth: 200 } }}
      >
        <MenuItem onClick={handleCopyLink}>
          <ListItemIcon>
            <ContentCopyIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Copy Link</ListItemText>
        </MenuItem>
        <MenuItem
          component="a"
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
            blog.title
          )}&url=${encodeURIComponent(window.location.href)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setShareAnchorEl(null)}
        >
          <ListItemIcon>
            <ShareOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Share on X (Twitter)</ListItemText>
        </MenuItem>
        <MenuItem
          component="a"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
            window.location.href
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setShareAnchorEl(null)}
        >
          <ListItemIcon>
            <LanguageOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Share on LinkedIn</ListItemText>
        </MenuItem>
        <MenuItem
          component="a"
          href={`https://wa.me/?text=${encodeURIComponent(
            `${blog.title} ${window.location.href}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setShareAnchorEl(null)}
        >
          <ListItemIcon>
            <ShareOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Share on WhatsApp</ListItemText>
        </MenuItem>
      </Menu>

      <Snackbar
        open={Boolean(snackbarMsg)}
        autoHideDuration={2500}
        onClose={() => setSnackbarMsg("")}
        message={snackbarMsg}
      />
    </Container>
  );
};

export default BlogView;
