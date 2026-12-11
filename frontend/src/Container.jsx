import { createContext, useContext, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Box,
  Container as MuiContainer,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import ReplyContainer from "./ReplyContainer";

const PAGE_INFO = {
  "/": {
    title: "Feed",
    description: "Catch up on the latest tweets from accounts you follow.",
    Icon: HomeOutlinedIcon,
  },
  "/profile": {
    title: "Profile",
    description: "View, edit, or manage the tweets you have posted.",
    Icon: PersonOutlinedIcon,
  },
  "/explore": {
    title: "Explore",
    description: "Discover fresh tweets from people you don't follow yet.",
    Icon: ExploreOutlinedIcon,
  },
  "/search": {
    title: "Search",
    description: "Find tweets by keywords, topics, or accounts you follow.",
    Icon: SearchOutlinedIcon,
  },
};

export const ReplyContext = createContext(null);

export function useReply() {
  return useContext(ReplyContext);
}

export default function Container({ children, footer }) {
  const { pathname } = useLocation();
  const pageInfo = PAGE_INFO[pathname];
  const [replyOpen, setReplyOpen] = useState(false);
  const [activeTweet, setActiveTweet] = useState(null);

  function openReplies(tweet = null) {
    setActiveTweet(tweet);
    setReplyOpen(true);
  }

  function closeReplies() {
    setReplyOpen(false);
  }

  return (
    <ReplyContext
      value={{
        replyOpen,
        activeTweet,
        setActiveTweet,
        openReplies,
        closeReplies,
      }}
    >
      <MuiContainer
        maxWidth={false}
        sx={{
          position: "relative",
          py: 3,
          minHeight: "calc(100vh - 56px)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "1fr minmax(0, 600px) 1fr" },
            gap: 3,
            alignItems: "start",
          }}
        >
          <Box
            sx={{
              display: { xs: "none", lg: "flex" },
              justifyContent: "flex-end",
            }}
          >
            {pageInfo && (
              <Paper
                variant="outlined"
                sx={{
                  position: "sticky",
                  top: 84,
                  width: 230,
                  p: 2.5,
                  borderRadius: 3,
                  borderColor: "divider",
                }}
              >
                <Stack spacing={1.25}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 2,
                        display: "grid",
                        placeItems: "center",
                        bgcolor: "rgba(29, 155, 240, 0.1)",
                        color: "#1d9bf0",
                      }}
                    >
                      <pageInfo.Icon fontSize="small" />
                    </Box>
                    <Typography variant="subtitle1" fontWeight={700}>
                      {pageInfo.title}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.55 }}
                  >
                    {pageInfo.description}
                  </Typography>
                </Stack>
              </Paper>
            )}
          </Box>

          <Stack spacing={2} sx={{ width: "100%", maxWidth: "sm", mx: "auto" }}>
            {children}
          </Stack>

          <Box sx={{ display: { xs: "none", lg: "block" } }} />
        </Box>
        {footer}
        <ReplyContainer
          open={replyOpen}
          tweet={activeTweet}
          onClose={closeReplies}
        />
      </MuiContainer>
    </ReplyContext>
  );
}
