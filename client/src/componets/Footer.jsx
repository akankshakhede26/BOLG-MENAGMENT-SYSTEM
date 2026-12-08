import React from "react";
import { Box, Button, Container, Divider, Stack, Typography } from "@mui/material";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const Footer = () => {
  const navigate = useNavigate();
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const role = useSelector((state) => state.auth.role);

  return (
    <Box
      component="footer"
      sx={{
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        mt: "auto",
      }}
    >
      <Container maxWidth="lg" sx={{ py: { xs: 4, sm: 6 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 3,
            pb: 4,
          }}
        >
          <Box>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "primary.main",
                color: "primary.contrastText",
                mb: 2,
              }}
            >
              <ArticleOutlinedIcon fontSize="small" />
            </Box>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Let&apos;s share something great
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Join readers and writers sharing stories, tutorials, and ideas on BlogsApp.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5}>
            {!isLoggedIn ? (
              <Button
                variant="contained"
                disableElevation
                onClick={() =>
                  navigate("/login", { state: { isSignupButtonPressed: true } })
                }
                sx={{ borderRadius: 2, px: 3 }}
              >
                Get started
              </Button>
            ) : role === "writer" ? (
              <Button
                component={Link}
                to="/blogs/add"
                variant="contained"
                disableElevation
                sx={{ borderRadius: 2, px: 3 }}
              >
                Write a post
              </Button>
            ) : (
              <Button
                component={Link}
                to="/blogs"
                variant="outlined"
                sx={{ borderRadius: 2, px: 3 }}
              >
                Explore posts
              </Button>
            )}
          </Stack>
        </Box>

        <Divider />

        <Box
          sx={{
            pt: 3,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box
              sx={{
                width: 26,
                height: 26,
                borderRadius: 1.5,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              <ArticleOutlinedIcon sx={{ fontSize: 15 }} />
            </Box>
            <Typography variant="subtitle2" fontWeight={700}>
              BlogsApp
            </Typography>
          </Stack>

          <Stack direction="row" spacing={3} alignItems="center">
            <Typography
              component={Link}
              to="/blogs"
              variant="caption"
              color="text.secondary"
              sx={{ textDecoration: "none", "&:hover": { color: "text.primary" } }}
            >
              All Blogs
            </Typography>
            {isLoggedIn && role === "writer" && (
              <Typography
                component={Link}
                to="/myBlogs"
                variant="caption"
                color="text.secondary"
                sx={{ textDecoration: "none", "&:hover": { color: "text.primary" } }}
              >
                My Blogs
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              © {new Date().getFullYear()} BlogsApp. All rights reserved.
            </Typography>
          </Stack>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
