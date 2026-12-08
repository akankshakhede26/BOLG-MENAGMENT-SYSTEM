import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Blog from "./Blog";
import { formatEditorialDate } from "../utils/dateUtils";
import config from "../config";
import placeholderImg from "../placeholder.jpg";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useCategories } from "../utils/useCategories";

const PAGE_LIMIT = 10;

const Blogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [authorFilter, setAuthorFilter] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });

  const [heroImgSrc, setHeroImgSrc] = useState(placeholderImg);
  const [heroAvatarFailed, setHeroAvatarFailed] = useState(false);

  const categories = useCategories();
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const role = useSelector((state) => state.auth.role);
  const loggedInUserId = localStorage.getItem("userId");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: PAGE_LIMIT,
        sort: sortBy,
      };
      if (selectedCategory !== "All") {
        params.category = selectedCategory;
      }
      if (searchQuery) {
        params.search = searchQuery;
      }
      if (savedOnly && loggedInUserId) {
        params.savedBy = loggedInUserId;
      }
      if (authorFilter?.id) {
        params.author = authorFilter.id;
      }

      const res = await axios.get(`${config.BASE_URL}/api/blogs`, { params });
      const payload = res.data?.data ?? res.data;
      setBlogs(payload?.blogs ?? []);
      if (payload?.pagination) {
        setPagination(payload.pagination);
      }
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, selectedCategory, searchQuery, savedOnly, loggedInUserId, authorFilter]);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const isFiltered =
    Boolean(searchQuery) ||
    selectedCategory !== "All" ||
    savedOnly ||
    Boolean(authorFilter) ||
    sortBy !== "newest";

  const showHero = !loading && blogs.length > 0 && page === 1 && !isFiltered;
  const heroBlog = showHero ? blogs[0] : null;
  const gridBlogs = showHero ? blogs.slice(1) : blogs;

  useEffect(() => {
    setHeroImgSrc(heroBlog?.img?.trim() ? heroBlog.img : placeholderImg);
    setHeroAvatarFailed(false);
  }, [heroBlog]);

  const handleCategoryChange = (catName) => {
    setSelectedCategory(catName);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handlePageChange = (_, nextPage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearchQuery("");
    setSelectedCategory("All");
    setSavedOnly(false);
    setAuthorFilter(null);
    setSortBy("newest");
    setPage(1);
  };

  const startItem =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(
    pagination.total,
    pagination.page * pagination.limit
  );

  const heroAuthorName =
    heroBlog && typeof heroBlog.user === "object"
      ? heroBlog.user?.name || "Unknown"
      : "Unknown";
  const heroAuthorAvatar =
    heroBlog && typeof heroBlog.user === "object"
      ? heroBlog.user?.avatar || ""
      : "";
  const heroTags = Array.isArray(heroBlog?.tags)
    ? heroBlog.tags.filter(Boolean).slice(0, 2)
    : [];

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 3, sm: 5 }, pb: 6 }}>
      {/* Editorial Top Header */}
      <Box sx={{ mb: { xs: 3, sm: 4 } }}>
        <Stack direction="row" alignItems="center" spacing={1} mb={2}>
          <Typography
            variant="caption"
            fontWeight={600}
            color="primary"
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.6 }}
          >
            Journal <ArrowForwardIcon sx={{ fontSize: 13 }} />
          </Typography>
          <Chip
            label={
              selectedCategory !== "All"
                ? selectedCategory
                : "Design, Tech & Stories"
            }
            size="small"
            sx={{
              height: 24,
              fontSize: "0.75rem",
              fontWeight: 600,
              bgcolor: "action.selected",
              color: "primary.main",
              borderRadius: 1.5,
            }}
          />
        </Stack>

        <Typography
          variant="h2"
          sx={{
            fontWeight: 700,
            fontSize: { xs: "2rem", sm: "2.75rem", md: "3rem" },
            letterSpacing: "-0.03em",
            lineHeight: 1.12,
            mb: 1.5,
          }}
        >
          The BlogsApp Journal
        </Typography>

        <Typography
          variant="body1"
          color="text.secondary"
          sx={{ maxWidth: 680, fontSize: { xs: "1rem", sm: "1.1rem" }, lineHeight: 1.6 }}
        >
          Carefully curated articles, engineering tutorials, design notes, and essays
          from writers and creators around the world.
        </Typography>
      </Box>

      {/* Featured Hero Article Banner */}
      {loading && page === 1 && !isFiltered ? (
        <Skeleton
          variant="rectangular"
          sx={{
            width: "100%",
            height: { xs: 340, sm: 430, md: 480 },
            borderRadius: 3,
            mb: 6,
          }}
        />
      ) : (
        heroBlog && (
          <Box
            onClick={() => navigate(`/blogs/${heroBlog._id}`)}
            sx={{
              position: "relative",
              width: "100%",
              height: { xs: 360, sm: 440, md: 500 },
              borderRadius: 3,
              overflow: "hidden",
              mb: 6,
              cursor: "pointer",
              bgcolor: "action.hover",
              "&:hover .hero-cover-img": {
                transform: "scale(1.02)",
              },
            }}
          >
            <Box
              component="img"
              className="hero-cover-img"
              src={heroImgSrc}
              alt={heroBlog.title}
              referrerPolicy="no-referrer"
              onError={() => {
                if (heroImgSrc !== placeholderImg) {
                  setHeroImgSrc(placeholderImg);
                }
              }}
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                transition: "transform 0.45s ease",
              }}
            />

            {/* Gradient Overlay */}
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(15, 23, 42, 0.04) 30%, rgba(15, 23, 42, 0.82) 100%)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                p: { xs: 2.5, sm: 4, md: 5 },
                color: "#fff",
              }}
            >
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: "1.35rem", sm: "1.85rem", md: "2.15rem" },
                  lineHeight: 1.25,
                  letterSpacing: "-0.02em",
                  maxWidth: 820,
                  mb: { xs: 2, sm: 3 },
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {heroBlog.title}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: { xs: "flex-start", md: "flex-end" },
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                {/* Left Metadata: Written by & Published on */}
                <Stack direction="row" spacing={{ xs: 3, sm: 5 }} alignItems="center">
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{ color: "rgba(255,255,255,0.75)", display: "block", mb: 0.6 }}
                    >
                      Written by
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Avatar
                        src={!heroAvatarFailed && heroAuthorAvatar ? heroAuthorAvatar : undefined}
                        imgProps={{
                          referrerPolicy: "no-referrer",
                          onError: () => setHeroAvatarFailed(true),
                        }}
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          bgcolor: "primary.main",
                        }}
                      >
                        {heroAuthorName.charAt(0).toUpperCase()}
                      </Avatar>
                      <Typography variant="body2" fontWeight={600}>
                        {heroAuthorName}
                      </Typography>
                    </Stack>
                  </Box>

                  <Box>
                    <Typography
                      variant="caption"
                      sx={{ color: "rgba(255,255,255,0.75)", display: "block", mb: 0.6 }}
                    >
                      Published on
                    </Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {formatEditorialDate(heroBlog.date, true)}
                    </Typography>
                  </Box>
                </Stack>

                {/* Right Metadata: File under */}
                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "rgba(255,255,255,0.75)", display: "block", mb: 0.8 }}
                  >
                    File under
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={0.8}>
                    <Chip
                      label={heroBlog.categoryId?.name || heroBlog.category || "General"}
                      size="small"
                      sx={{
                        color: "#fff",
                        border: "1px solid rgba(255,255,255,0.45)",
                        bgcolor: "rgba(255,255,255,0.14)",
                        backdropFilter: "blur(6px)",
                        fontWeight: 600,
                        fontSize: "0.74rem",
                      }}
                    />
                    {heroTags.map((tag, i) => (
                      <Chip
                        key={`${tag}-${i}`}
                        label={tag}
                        size="small"
                        sx={{
                          color: "#fff",
                          border: "1px solid rgba(255,255,255,0.4)",
                          bgcolor: "rgba(255,255,255,0.1)",
                          backdropFilter: "blur(6px)",
                          fontSize: "0.74rem",
                        }}
                      />
                    ))}
                    {heroBlog.readTime && (
                      <Chip
                        label={heroBlog.readTime}
                        size="small"
                        sx={{
                          color: "#fff",
                          border: "1px solid rgba(255,255,255,0.4)",
                          bgcolor: "rgba(255,255,255,0.1)",
                          backdropFilter: "blur(6px)",
                          fontSize: "0.74rem",
                        }}
                      />
                    )}
                  </Stack>
                </Box>
              </Box>
            </Box>
          </Box>
        )
      )}

      {/* Section Header + Action Pill */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 3,
        }}
      >
        <Typography variant="h5" fontWeight={700} letterSpacing="-0.02em">
          {isFiltered
            ? "Filtered blog posts"
            : page > 1
            ? `All blog posts — Page ${page}`
            : "Featured blog posts"}
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.2, alignItems: "center" }}>
          <TextField
            size="small"
            placeholder="Search title, tag, author..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={{ minWidth: { xs: "100%", sm: 210 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            size="small"
            value={sortBy}
            onChange={handleSortChange}
            sx={{ minWidth: 132 }}
          >
            <MenuItem value="newest">Newest First</MenuItem>
            <MenuItem value="oldest">Oldest First</MenuItem>
            <MenuItem value="popular">Most Liked</MenuItem>
          </TextField>

          {isLoggedIn && (
            <Chip
              icon={<BookmarkIcon fontSize="small" />}
              label="Saved"
              clickable
              color={savedOnly ? "primary" : "default"}
              variant={savedOnly ? "filled" : "outlined"}
              onClick={() => {
                setSavedOnly((prev) => !prev);
                setPage(1);
              }}
            />
          )}

          {isFiltered && (
            <Button
              size="small"
              onClick={handleResetFilters}
              sx={{
                bgcolor: "action.selected",
                borderRadius: 2,
                px: 2,
                py: 0.9,
              }}
            >
              View all posts
            </Button>
          )}

          {isLoggedIn && role === "writer" && (
            <Button
              component={Link}
              to="/blogs/add"
              variant="contained"
              disableElevation
              startIcon={<AddIcon />}
              sx={{ whiteSpace: "nowrap", px: 2.2, borderRadius: 2 }}
            >
              Write Blog
            </Button>
          )}
        </Box>
      </Box>

      {/* Category Filter Pills */}
      <Stack direction="row" flexWrap="wrap" gap={1} mb={3.5}>
        <Chip
          label="All"
          clickable
          size="small"
          color={selectedCategory === "All" ? "primary" : "default"}
          variant={selectedCategory === "All" ? "filled" : "outlined"}
          onClick={() => handleCategoryChange("All")}
        />
        {categories.map((cat) => {
          const catName = typeof cat === "string" ? cat : cat.name;
          const catColor = typeof cat === "object" ? cat.color : "";
          const isSelected = selectedCategory === catName;
          return (
            <Chip
              key={cat._id || catName}
              label={catName}
              clickable
              size="small"
              color={isSelected ? "primary" : "default"}
              variant={isSelected ? "filled" : "outlined"}
              onClick={() => handleCategoryChange(catName)}
              sx={
                !isSelected && catColor
                  ? { borderColor: catColor, color: catColor }
                  : undefined
              }
            />
          );
        })}
      </Stack>

      {/* Active Author Filter Banner */}
      {authorFilter && (
        <Stack direction="row" alignItems="center" spacing={1} mb={3}>
          <Typography variant="body2" color="text.secondary">
            Showing posts by:
          </Typography>
          <Chip
            label={authorFilter.name}
            color="primary"
            size="small"
            onDelete={() => {
              setAuthorFilter(null);
              setPage(1);
            }}
          />
        </Stack>
      )}

      {/* 3-Column Editorial Grid */}
      {loading ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            columnGap: 3.5,
            rowGap: 5,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Box key={item}>
              <Skeleton
                variant="rectangular"
                sx={{ aspectRatio: "16 / 10", height: "auto", borderRadius: 2.5, mb: 2 }}
              />
              <Skeleton width="85%" height={28} />
              <Skeleton width="100%" height={20} sx={{ mt: 1 }} />
              <Skeleton width="70%" height={20} />
              <Skeleton width="45%" height={24} sx={{ mt: 1.5 }} />
            </Box>
          ))}
        </Box>
      ) : gridBlogs.length > 0 || heroBlog ? (
        <>
          {gridBlogs.length > 0 && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(3, 1fr)",
                },
                columnGap: 3.5,
                rowGap: 5,
              }}
            >
              {gridBlogs.map((blog, index) => {
                const blogUserId =
                  typeof blog.user === "object" ? blog.user?._id : blog.user;
                const blogUserName =
                  typeof blog.user === "object" ? blog.user?.name : "";
                const blogUserAvatar =
                  typeof blog.user === "object" ? blog.user?.avatar : "";
                const categoryColor =
                  typeof blog.categoryId === "object" ? blog.categoryId?.color : "";
                return (
                  <Blog
                    key={blog._id || index}
                    id={blog._id}
                    isUser={Boolean(
                      loggedInUserId && blogUserId && loggedInUserId === blogUserId
                    )}
                    title={blog.title}
                    summary={blog.summary}
                    desc={blog.desc}
                    img={blog.img}
                    category={blog.categoryId?.name || blog.category || "General"}
                    categoryColor={categoryColor}
                    tags={blog.tags}
                    readTime={blog.readTime}
                    status={blog.status}
                    likes={blog.likes}
                    user={blogUserName || "Unknown"}
                    userAvatar={blogUserAvatar}
                    authorObj={typeof blog.user === "object" ? blog.user : null}
                    rawDate={blog.date}
                    date={blog.date ? formatEditorialDate(blog.date) : ""}
                    onDelete={loadBlogs}
                    onFilterAuthor={(id, name) => {
                      setAuthorFilter({ id, name });
                      setPage(1);
                    }}
                  />
                );
              })}
            </Box>
          )}

          {/* Pagination Footer */}
          <Box
            sx={{
              mt: 6,
              pt: 3,
              borderTop: 1,
              borderColor: "divider",
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Showing {startItem}–{endItem} of {pagination.total} blogs (10 per page)
            </Typography>
            <Pagination
              count={pagination.totalPages}
              page={pagination.page}
              onChange={handlePageChange}
              color="primary"
              shape="rounded"
              size="large"
              showFirstButton
              showLastButton
            />
          </Box>
        </>
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: "center",
            borderRadius: 3,
            border: 1,
            borderColor: "divider",
          }}
        >
          <Typography variant="h6" fontWeight={600} gutterBottom>
            {isFiltered ? "No matching blogs found" : "No blogs published yet"}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {isFiltered
              ? "Try clearing your search, saved toggle, or category filter."
              : "Be the first writer to share a blog post."}
          </Typography>
          {isFiltered ? (
            <Button variant="outlined" onClick={handleResetFilters}>
              Reset Filters
            </Button>
          ) : isLoggedIn && role === "writer" ? (
            <Button
              component={Link}
              to="/blogs/add"
              variant="contained"
              disableElevation
              startIcon={<AddIcon />}
            >
              Write your first blog
            </Button>
          ) : (
            <Button component={Link} to="/login" variant="contained" disableElevation>
              Login to explore
            </Button>
          )}
        </Paper>
      )}
    </Container>
  );
};

export default Blogs;
