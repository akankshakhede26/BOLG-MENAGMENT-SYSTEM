import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Link as MuiLink,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import ModeEditOutlineOutlinedIcon from "@mui/icons-material/ModeEditOutlineOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import CheckIcon from "@mui/icons-material/Check";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import config from "../config";
import placeholderImg from "../placeholder.jpg";
import { authActions } from "../store";
import { formatEditorialDate } from "../utils/dateUtils";
import { copyToClipboard, triggerBrowserShare } from "../utils/shareUtils";

const Blog = ({
  title,
  summary,
  desc,
  img,
  category,
  categoryColor,
  tags = [],
  readTime,
  status,
  likes = [],
  user,
  userAvatar,
  authorObj,
  isUser,
  id,
  date,
  rawDate,
  onDelete,
  onFilterAuthor,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const savedBlogIds = useSelector((state) => state.auth.savedBlogIds);
  const currentUserId = localStorage.getItem("userId");

  const [imgSrc, setImgSrc] = useState(img?.trim() ? img : placeholderImg);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [openAuthor, setOpenAuthor] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [sharedCopied, setSharedCopied] = useState(false);

  const initialLikes = Array.isArray(likes)
    ? likes.map((l) => (typeof l === "object" ? l._id : l))
    : [];
  const [likeIds, setLikeIds] = useState(initialLikes);

  useEffect(() => {
    setLikeIds(
      Array.isArray(likes)
        ? likes.map((l) => (typeof l === "object" ? l._id : l))
        : []
    );
  }, [likes]);

  useEffect(() => {
    setImgSrc(img?.trim() ? img : placeholderImg);
  }, [img]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [userAvatar]);

  const isLiked = Boolean(currentUserId && likeIds.includes(currentUserId));
  const isSaved = Boolean(id && savedBlogIds.includes(id));

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/myBlogs/${id}`);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axios.delete(`${config.BASE_URL}/api/blogs/${id}`);
      setOpenConfirm(false);
      if (onDelete) {
        onDelete();
      } else {
        navigate("/blogs");
      }
    } catch (err) {
      console.error("Failed to delete blog:", err);
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleLike = async (e) => {
    e?.stopPropagation();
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

  const handleToggleSave = async (e) => {
    e?.stopPropagation();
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

  const handleShareCard = async (e) => {
    e?.stopPropagation();
    const shareUrl = `${window.location.origin}/blogs/${id}`;
    const result = await triggerBrowserShare({
      title,
      text: summary || title,
      url: shareUrl,
    });
    if (result.status === "fallback") {
      try {
        await copyToClipboard(shareUrl);
        setSharedCopied(true);
        setTimeout(() => setSharedCopied(false), 2000);
      } catch {
        // ignore
      }
    }
  };

  const excerptText = summary?.trim() ? summary : desc;
  const formattedDate = rawDate
    ? formatEditorialDate(rawDate)
    : date;

  return (
    <>
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          "&:hover .editorial-card-img": {
            transform: "scale(1.03)",
          },
          "&:hover .editorial-card-arrow": {
            transform: "translate(2px, -2px)",
          },
        }}
      >
        {/* Clean Borderless 16:10 Rounded Cover */}
        <Box
          onClick={() => navigate(`/blogs/${id}`)}
          sx={{
            position: "relative",
            width: "100%",
            aspectRatio: "16 / 10",
            borderRadius: 2.5,
            overflow: "hidden",
            bgcolor: "action.hover",
            cursor: "pointer",
            mb: 2,
          }}
        >
          <Box
            component="img"
            className="editorial-card-img"
            src={imgSrc}
            alt={title || "Blog cover"}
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
              transition: "transform 0.35s ease",
            }}
          />

          {/* Top-Left Category / Draft Pill */}
          <Stack
            direction="row"
            spacing={0.8}
            sx={{ position: "absolute", top: 12, left: 12 }}
          >
            {category && (
              <Chip
                label={category}
                size="small"
                sx={{
                  bgcolor: categoryColor || "rgba(15, 23, 42, 0.72)",
                  color: "#fff",
                  backdropFilter: "blur(6px)",
                  fontWeight: 600,
                  fontSize: "0.7rem",
                  height: 24,
                }}
              />
            )}
            {status === "draft" && (
              <Chip
                label="Draft"
                size="small"
                color="warning"
                sx={{ fontWeight: 700, fontSize: "0.7rem", height: 24 }}
              />
            )}
          </Stack>

          {/* Top-Right Edit/Delete Floating Controls for Owner */}
          {isUser && (
            <Stack
              direction="row"
              spacing={0.5}
              onClick={(e) => e.stopPropagation()}
              sx={{
                position: "absolute",
                top: 10,
                right: 10,
                bgcolor: "rgba(15, 23, 42, 0.65)",
                backdropFilter: "blur(6px)",
                borderRadius: 2,
                p: 0.3,
              }}
            >
              <Tooltip title="Edit blog">
                <IconButton
                  size="small"
                  onClick={handleEdit}
                  sx={{ color: "#fff" }}
                >
                  <ModeEditOutlineOutlinedIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete blog">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenConfirm(true);
                  }}
                  sx={{ color: "#fca5a5" }}
                >
                  <DeleteOutlineIcon sx={{ fontSize: 17 }} />
                </IconButton>
              </Tooltip>
            </Stack>
          )}
        </Box>

        {/* Title + NorthEast Arrow */}
        <Box
          onClick={() => navigate(`/blogs/${id}`)}
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1.5,
            cursor: "pointer",
            mb: 1,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: "1.125rem",
              lineHeight: 1.35,
              letterSpacing: "-0.01em",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {title}
          </Typography>
          <NorthEastIcon
            className="editorial-card-arrow"
            sx={{
              fontSize: 18,
              mt: 0.4,
              flexShrink: 0,
              color: "text.primary",
              transition: "transform 0.2s ease",
            }}
          />
        </Box>

        {/* Clean Excerpt */}
        <Typography
          variant="body2"
          color="text.secondary"
          onClick={() => navigate(`/blogs/${id}`)}
          sx={{
            cursor: "pointer",
            lineHeight: 1.6,
            mb: 2,
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {excerptText}
        </Typography>

        {/* Author • Date + Compact Actions */}
        <Box
          sx={{
            mt: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box
            onClick={() => {
              if (authorObj) setOpenAuthor(true);
            }}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              minWidth: 0,
              cursor: authorObj ? "pointer" : "default",
            }}
          >
            <Avatar
              src={!avatarFailed && userAvatar ? userAvatar : undefined}
              imgProps={{
                referrerPolicy: "no-referrer",
                onError: () => setAvatarFailed(true),
              }}
              sx={{
                width: 26,
                height: 26,
                fontSize: "0.75rem",
                fontWeight: 700,
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              {user ? user.charAt(0).toUpperCase() : "?"}
            </Avatar>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                color: "text.primary",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {user || "Unknown"}
              {formattedDate && (
                <Box component="span" sx={{ color: "text.secondary", fontWeight: 500 }}>
                  {" • "}
                  {formattedDate}
                </Box>
              )}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <Tooltip title={isLiked ? "Unlike" : "Like"}>
              <Button
                size="small"
                color={isLiked ? "error" : "inherit"}
                onClick={handleToggleLike}
                startIcon={
                  isLiked ? (
                    <FavoriteIcon sx={{ fontSize: "15px !important" }} />
                  ) : (
                    <FavoriteBorderIcon sx={{ fontSize: "15px !important" }} />
                  )
                }
                sx={{
                  minWidth: "auto",
                  px: 0.8,
                  py: 0.2,
                  fontSize: "0.75rem",
                  color: isLiked ? "error.main" : "text.secondary",
                }}
              >
                {likeIds.length}
              </Button>
            </Tooltip>

            <Tooltip title={isSaved ? "Remove bookmark" : "Save blog"}>
              <IconButton
                size="small"
                color={isSaved ? "primary" : "default"}
                onClick={handleToggleSave}
                sx={{ p: 0.5 }}
              >
                {isSaved ? (
                  <BookmarkIcon sx={{ fontSize: 16 }} />
                ) : (
                  <BookmarkBorderIcon sx={{ fontSize: 16 }} />
                )}
              </IconButton>
            </Tooltip>

            <Tooltip title={sharedCopied ? "Link copied!" : "Share"}>
              <IconButton
                size="small"
                color={sharedCopied ? "success" : "default"}
                onClick={handleShareCard}
                sx={{ p: 0.5 }}
              >
                {sharedCopied ? (
                  <CheckIcon sx={{ fontSize: 16 }} />
                ) : (
                  <ShareOutlinedIcon sx={{ fontSize: 16 }} />
                )}
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>

      {/* Author Quick-View Dialog */}
      {authorObj && (
        <Dialog
          open={openAuthor}
          onClose={() => setOpenAuthor(false)}
          maxWidth="xs"
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogContent sx={{ p: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
              <Avatar
                src={!avatarFailed && userAvatar ? userAvatar : undefined}
                imgProps={{
                  referrerPolicy: "no-referrer",
                  onError: () => setAvatarFailed(true),
                }}
                sx={{ width: 56, height: 56, bgcolor: "primary.main", fontWeight: 700 }}
              >
                {authorObj.name ? authorObj.name.charAt(0).toUpperCase() : "?"}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="h6" fontWeight={700} noWrap>
                    {authorObj.name}
                  </Typography>
                  <Chip
                    label={authorObj.role === "writer" ? "Writer" : "Reader"}
                    size="small"
                    color="primary"
                    sx={{ height: 20, fontSize: "0.68rem" }}
                  />
                </Stack>
                {authorObj.username && (
                  <Typography variant="body2" color="primary" fontWeight={600}>
                    @{authorObj.username}
                  </Typography>
                )}
              </Box>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.6 }}>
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
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            {onFilterAuthor && authorObj._id && (
              <Button
                onClick={() => {
                  onFilterAuthor(authorObj._id, authorObj.name);
                  setOpenAuthor(false);
                }}
              >
                View Author&apos;s Posts
              </Button>
            )}
            <Button variant="contained" disableElevation onClick={() => setOpenAuthor(false)}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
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
            Are you sure you want to delete &quot;{title}&quot;? This action cannot be undone.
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
    </>
  );
};

export default Blog;
