import { useContext, useState } from "react";
import {
  Avatar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import { useSnackbar } from "./Contexts/SnackBarContext";
import { ReplyContext } from "./Container";
import {
  followUser,
  likeTweet,
  unfollowUser,
  unlikeTweet,
} from "./api/socialApi";
import { deleteTweet, editTweet } from "./api/tweetApi";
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

  followAction,
  isOwner = false,
  onUpdated,
  onDeleted,
}) {
  const { showSnackbar } = useSnackbar();
  const replyContext = useContext(ReplyContext);
  const [followState, setFollowState] = useState(followAction);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editContent, setEditContent] = useState(tweet.content);
  const [loading, setLoading] = useState(false);
  const [liked, setLiked] = useState(Boolean(tweet.is_liked));
  const [likeCount, setLikeCount] = useState(tweet.likes ?? 0);
  const [likeLoading, setLikeLoading] = useState(false);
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

  async function handleLikeToggle() {
    if (likeLoading) return;

    setLikeLoading(true);
    try {
      if (liked) {
        await unlikeTweet(tweet.id);
        setLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
        onLike?.(tweet.id, false);
      } else {
        await likeTweet(tweet.id);
        setLiked(true);
        setLikeCount((prev) => prev + 1);
        onLike?.(tweet.id, true);
      }
    } catch (error) {
      showSnackbar(
        error?.response?.data?.detail ||
          (liked ? "Failed to unlike tweet" : "Failed to like tweet"),
      );
    } finally {
      setLikeLoading(false);
    }
  }

  function handleOpenEdit() {
    setEditContent(tweet.content);
    setEditOpen(true);
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    const trimmed = editContent.trim();
    if (!trimmed) return;

    setLoading(true);
    try {
      await editTweet(tweet.id, trimmed);
      setEditOpen(false);
      showSnackbar("Tweet updated");
      onUpdated?.(tweet.id, trimmed);
    } catch (error) {
      showSnackbar(error?.response?.data?.detail || "Failed to update tweet");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    setLoading(true);
    try {
      await deleteTweet(tweet.id);
      setDeleteOpen(false);
      showSnackbar("Tweet deleted");
      onDeleted?.(tweet.id);
    } catch (error) {
      showSnackbar(error?.response?.data?.detail || "Failed to delete tweet");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, width: 380 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar>{tweet.user.handle.toUpperCase()}</Avatar>
          <Stack sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle2">{tweet.user.handle}</Typography>
            <Typography variant="caption" color="text.secondary">
              {tweet.created_at.split("T")[0]}
            </Typography>
          </Stack>
          {isOwner ? (
            <Stack direction="row" spacing={0.5}>
              <IconButton
                size="small"
                aria-label="Edit tweet"
                onClick={handleOpenEdit}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                color="error"
                aria-label="Delete tweet"
                onClick={() => setDeleteOpen(true)}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Stack>
          ) : (
            followState && (
              <Button
                size="small"
                variant="outlined"
                color={isFollowing ? "inherit" : "primary"}
                onClick={handleFollowToggle}
              >
                {FOLLOW_LABELS[followState]}
              </Button>
            )
          )}
        </Stack>

        <Typography variant="body1" sx={{ overflowWrap: "anywhere" }}>
          {tweet.content}
        </Typography>

        <Stack direction="row" spacing={3} alignItems="center" sx={{ pt: 0.5 }}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <IconButton
              size="small"
              aria-label={liked ? "Unlike tweet" : "Like tweet"}
              disabled={likeLoading}
              onClick={handleLikeToggle}
              sx={{
                color: liked ? "#e0245e" : "text.secondary",
                "&:hover": {
                  color: "#e0245e",
                  bgcolor: "rgba(224, 36, 94, 0.08)",
                },
              }}
            >
              {liked ? (
                <FavoriteIcon fontSize="small" />
              ) : (
                <FavoriteBorderIcon fontSize="small" />
              )}
            </IconButton>
            <Typography
              variant="body2"
              sx={{
                color: liked ? "#e0245e" : "text.secondary",
                fontWeight: liked ? 600 : 400,
                userSelect: "none",
              }}
            >
              {likeCount}
            </Typography>
          </Stack>

          <IconButton
            size="small"
            aria-label="Reply to tweet"
            onClick={() => {
              replyContext?.setActiveTweet(tweet.id);
              replyContext?.openReplies(tweet.id);
            }}
            sx={{
              color: "text.secondary",
              "&:hover": {
                color: "#1d9bf0",
                bgcolor: "rgba(29, 155, 240, 0.1)",
              },
            }}
          >
            <ChatBubbleOutlineOutlinedIcon fontSize="small" />
          </IconButton>
        </Stack>
      </Stack>

      <Dialog
        open={editOpen}
        onClose={() => !loading && setEditOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <form onSubmit={handleEditSubmit}>
          <DialogTitle>Edit Tweet</DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              multiline
              rows={4}
              fullWidth
              margin="dense"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              inputProps={{ maxLength: 255 }}
              helperText={`${editContent.length}/255`}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setEditOpen(false)} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading || !editContent.trim()}
            >
              {loading ? "Saving..." : "Save"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog
        open={deleteOpen}
        onClose={() => !loading && setDeleteOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Delete Tweet</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this tweet? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteConfirm}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
