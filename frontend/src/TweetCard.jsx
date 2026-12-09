import { useState } from "react";
import { Avatar, Button, Paper, Stack, Typography } from "@mui/material";
import { useSnackbar } from "./Contexts/SnackBarContext";
import { followUser, unfollowUser } from "./api/socialApi";

const DEFAULT_TWEET = {
  id: 7,
  user: {
    id: 5,
    handle: "lex",
  },
  created_at: "2026-12-07T06:47:27.304139Z",
  content: "yoo",
  likes: 0,
  parent: null,
};

const FOLLOW_LABELS = {
  follow: "Follow",
  following: "Following",
  unfollow: "Unfollow",
  unfollowed: "Unfollowed",
};

export default function TweetCard({
  tweet = DEFAULT_TWEET,
  onLike,
  onReply,
  followAction,
}) {
  const { showSnackbar } = useSnackbar();
  const [followState, setFollowState] = useState(followAction);
  const isFollowing = followState === "unfollow" || followState === "following";

  async function handleFollowToggle() {
    try {
      if (isFollowing) {
        await unfollowUser(tweet.user.id);
        setFollowState("unfollowed");
        showSnackbar("Unfollowed user");
      } else {
        await followUser(tweet.user.id);
        setFollowState("following");
        showSnackbar("Now following user");
      }
    } catch (error) {
      showSnackbar(
        error?.response?.data?.detail ||
          (isFollowing ? "Failed to unfollow user" : "Failed to follow user"),
      );
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar>{tweet.user.handle.toUpperCase()}</Avatar>
          <Stack sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle2">{tweet.user.handle}</Typography>
            <Typography variant="caption" color="text.secondary">
              {tweet.created_at.split("T")[0]}
            </Typography>
          </Stack>
          {followState && (
            <Button
              size="small"
              variant="outlined"
              color={isFollowing ? "inherit" : "primary"}
              onClick={handleFollowToggle}
            >
              {FOLLOW_LABELS[followState]}
            </Button>
          )}
        </Stack>

        <Typography variant="body1">{tweet.content}</Typography>

        <Stack direction="row" spacing={1}>
          <Button size="small" onClick={() => onLike?.(tweet.id)}>
            Like ({tweet.likes})
          </Button>
          {onReply && (
            <Button size="small" onClick={() => onReply(tweet)}>
              Reply
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
