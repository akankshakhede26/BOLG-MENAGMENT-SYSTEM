import React, { useEffect, useState } from "react";
import axios from "axios";
import Blog from "./Blog";
import {
  Box,
  Button,
  Container,
  Pagination,
  Paper,
  Skeleton,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import CreateOutlinedIcon from "@mui/icons-material/CreateOutlined";
import config from "../config";
import { authActions } from "../store";

const UserBlogs = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const dispatch = useDispatch();
  const role = useSelector((state) => state.auth.role);
  const id = localStorage.getItem("userId");

  const loadUserBlogs = async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await axios.get(`${config.BASE_URL}/api/blogs/user/${id}`);
      const payload = res.data?.data ?? res.data;
      setUser(payload?.user ?? null);
    } catch (err) {
      console.error("Failed to fetch user blogs:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserBlogs();
  }, [id]);

  const userBlogs = user?.blogs ?? [];
  const PAGE_LIMIT = 10;
  const totalPages = Math.max(1, Math.ceil(userBlogs.length / PAGE_LIMIT));
  const pagedBlogs = userBlogs.slice(
    (page - 1) * PAGE_LIMIT,
    page * PAGE_LIMIT
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} letterSpacing="-0.02em">
            My Blogs
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {user?.name
              ? `Manage published posts and drafts by ${user.name}.`
              : "Manage your published blog posts and drafts."}
          </Typography>
        </Box>
        {id && role === "writer" && (
          <Button
            component={Link}
            to="/blogs/add"
            variant="contained"
            disableElevation
            startIcon={<AddIcon />}
          >
            New Blog
          </Button>
        )}
      </Box>

      {loading ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            gap: 3,
          }}
        >
          {[0, 1, 2].map((item) => (
            <Paper
              key={item}
              elevation={0}
              sx={{ borderRadius: 3, border: 1, borderColor: "divider", overflow: "hidden" }}
            >
              <Skeleton variant="rectangular" height={190} />
              <Box sx={{ p: 2.5 }}>
                <Skeleton width="50%" height={24} />
                <Skeleton width="90%" height={30} sx={{ mt: 1 }} />
                <Skeleton width="100%" height={20} sx={{ mt: 1 }} />
              </Box>
            </Paper>
          ))}
        </Box>
      ) : userBlogs.length > 0 ? (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 3,
            }}
          >
            {pagedBlogs.map((blog, index) => (
              <Blog
                key={blog._id || index}
                id={blog._id}
                isUser={true}
                title={blog.title}
                summary={blog.summary}
                desc={blog.desc ?? blog.description}
                img={blog.img ?? blog.image}
                category={blog.categoryId?.name || blog.category || "General"}
                categoryColor={
                  typeof blog.categoryId === "object" ? blog.categoryId?.color : ""
                }
                tags={blog.tags}
                readTime={blog.readTime}
                status={blog.status}
                likes={blog.likes}
                user={user?.name}
                userAvatar={user?.avatar}
                authorObj={user}
                rawDate={blog.date}
                date={blog.date ? new Date(blog.date).toLocaleDateString() : ""}
                onDelete={loadUserBlogs}
              />
            ))}
          </Box>
          {totalPages > 1 && (
            <Box sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(_, p) => setPage(p)}
                color="primary"
                shape="rounded"
              />
            </Box>
          )}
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
            {!id
              ? "Please log in to view your blogs"
              : role !== "writer"
              ? "Reader accounts don't publish blogs"
              : "You haven't written any blogs yet"}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            {!id
              ? "Sign in to manage and edit your posts."
              : role !== "writer"
              ? "Switch to a Writer account to start publishing articles."
              : "Create your first post and share it with others."}
          </Typography>
          {id && role !== "writer" ? (
            <Button
              variant="contained"
              disableElevation
              startIcon={<CreateOutlinedIcon />}
              onClick={async () => {
                await axios.put(`${config.BASE_URL}/api/users/${id}`, {
                  role: "writer",
                });
                dispatch(authActions.setRole("writer"));
              }}
            >
              Switch to Writer Role
            </Button>
          ) : (
            <Button
              component={Link}
              to={id ? "/blogs/add" : "/login"}
              variant="contained"
              disableElevation
            >
              {id ? "Create Blog" : "Go to Login"}
            </Button>
          )}
        </Paper>
      )}
    </Container>
  );
};

export default UserBlogs;
