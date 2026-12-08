import { createTheme } from "@mui/material/styles";

export const darkTheme = {
  bg: "#0f172a",
  bgLi: "#1e293b",
  text: "#f8fafc",
  textSof: "#94a3b8",
};

export const lightTheme = {
  bg: "#ffffff",
  bgLi: "#f8fafc",
  text: "#0f172a",
  textSof: "#64748b",
};

export const getMuiTheme = (isDark) =>
  createTheme({
    palette: {
      mode: isDark ? "dark" : "light",
      primary: {
        main: isDark ? "#38bdf8" : "#0f766e",
      },
      secondary: {
        main: "#6366f1",
      },
      background: {
        default: isDark ? "#0b1120" : "#f8fafc",
        paper: isDark ? "#111827" : "#ffffff",
      },
      text: {
        primary: isDark ? "#f1f5f9" : "#0f172a",
        secondary: isDark ? "#94a3b8" : "#64748b",
      },
    },
    typography: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      button: {
        textTransform: "none",
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 12,
    },
  });
