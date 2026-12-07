import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import Tweet from "./Tweet";

const APPLE_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif';

const NAV_ITEMS = [
  { label: "Feed", path: "/" },
  { label: "Explore", path: "/explore" },
];

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [tweetOpen, setTweetOpen] = useState(false);

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.8)",
        backdropFilter: "saturate(180%) blur(20px)",
        borderBottom: "1px solid rgba(0, 0, 0, 0.08)",
        color: "#1d1d1f",
      }}
    >
      <Container maxWidth="md">
        <Toolbar
          disableGutters
          sx={{ justifyContent: "space-between", minHeight: 56 }}
        >
          <Typography
            variant="h6"
            onClick={() => navigate("/")}
            sx={{
              fontFamily: APPLE_FONT,
              fontWeight: 600,
              letterSpacing: "-0.025em",
              color: "#1d1d1f",
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            Twitter
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  sx={{
                    fontFamily: APPLE_FONT,
                    fontSize: "0.9rem",
                    fontWeight: isActive ? 600 : 400,
                    textTransform: "none",
                    borderRadius: "980px",
                    px: 2,
                    py: 0.6,
                    color: isActive ? "#1d1d1f" : "#6e6e73",
                    bgcolor: isActive ? "rgba(0, 0, 0, 0.06)" : "transparent",
                    "&:hover": {
                      bgcolor: isActive
                        ? "rgba(0, 0, 0, 0.08)"
                        : "rgba(0, 0, 0, 0.04)",
                      color: "#1d1d1f",
                    },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              variant="contained"
              disableElevation
              onClick={() => setTweetOpen(true)}
              sx={{
                fontFamily: APPLE_FONT,
                fontSize: "0.875rem",
                fontWeight: 500,
                textTransform: "none",
                borderRadius: "980px",
                px: 2,
                py: 0.6,
                bgcolor: "#0071e3",
                "&:hover": {
                  bgcolor: "#0077ed",
                },
              }}
            >
              Tweet
            </Button>
            <Button
              onClick={handleLogout}
              sx={{
                fontFamily: APPLE_FONT,
                fontSize: "0.875rem",
                fontWeight: 500,
                textTransform: "none",
                borderRadius: "980px",
                px: 2,
                py: 0.6,
                color: "#0071e3",
                "&:hover": {
                  bgcolor: "rgba(0, 113, 227, 0.08)",
                },
              }}
            >
              Sign out
            </Button>
          </Stack>
        </Toolbar>
      </Container>
      <Tweet open={tweetOpen} onClose={() => setTweetOpen(false)} />
    </AppBar>
  );
}
