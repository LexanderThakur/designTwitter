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

const NAV_ITEMS = [
  { label: "Profile", path: "/profile" },
  { label: "Feed", path: "/" },
  { label: "Explore", path: "/explore" },
  { label: "Search", path: "/search" },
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
    <AppBar position="sticky" color="default" elevation={1}>
      <Container maxWidth="md">
        <Toolbar disableGutters sx={{ justifyContent: "space-between" }}>
          <Typography
            variant="h6"
            fontWeight={600}
            onClick={() => navigate("/")}
            sx={{ cursor: "pointer" }}
          >
            Twitter
          </Typography>

          <Stack direction="row" spacing={1}>
            {NAV_ITEMS.map((item) => (
              <Button
                key={item.path}
                onClick={() => navigate(item.path)}
                variant={location.pathname === item.path ? "outlined" : "text"}
              >
                {item.label}
              </Button>
            ))}
          </Stack>

          <Stack direction="row" spacing={1}>
            <Button variant="contained" onClick={() => setTweetOpen(true)}>
              Tweet
            </Button>
            <Button onClick={handleLogout}>Sign out</Button>
          </Stack>
        </Toolbar>
      </Container>

      <Tweet open={tweetOpen} onClose={() => setTweetOpen(false)} />
    </AppBar>
  );
}
