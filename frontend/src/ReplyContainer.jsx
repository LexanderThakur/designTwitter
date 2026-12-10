import {
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ReplyCard from "./ReplyCard";
import { useState, useEffect } from "react";
import { useSnackbar } from "./Contexts/SnackBarContext";
import { createTweet, get_replies } from "./api/tweetApi";
export default function ReplyContainer({ open, tweet, onClose }) {
  const { showSnackbar } = useSnackbar();
  const [replies, setReplies] = useState([]);
  const [replyValue, setReplyValue] = useState("");
  async function handle_get_replies() {
    try {
      const data = await get_replies(tweet);
      setReplies(data);
    } catch (error) {
      console.log(error);
      showSnackbar(error?.response?.detail || "Failed to fetch replies");
    }
  }
  async function handle_reply() {
    if (!replyValue.trim()) {
      showSnackbar("Cant make empty reply");
      return;
    }

    try {
      await createTweet(replyValue, tweet);
      setReplyValue("");
      await handle_get_replies();
      showSnackbar("Replied Succesfully");
    } catch (error) {
      console.log(error);
      showSnackbar(error?.response?.detail || "Failed to Reply");
    }
  }

  useEffect(() => {
    if (!open || !tweet) return;
    handle_get_replies();
  }, [open, tweet]);

  if (!open) return null;

  const replyList = replies ?? tweet?.replies ?? [];

  return (
    <Paper
      elevation={6}
      variant="outlined"
      sx={{
        position: "absolute",
        bottom: 24,
        right: 140,
        width: 420,
        maxWidth: "calc(100% - 48px)",
        height: 540,
        maxHeight: "calc(100vh - 96px)",
        borderRadius: 5,
        p: 2,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        bgcolor: "background.paper",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1" fontWeight={600}>
          {tweet?.user?.handle ? `Replies to @${tweet.user.handle}` : "Replies"}
        </Typography>
        <IconButton size="small" aria-label="Close replies" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Stack>

      <Divider />

      <Box sx={{ flexGrow: 1, overflowY: "auto", minHeight: 140 }}>
        {replyList.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No replies yet.
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            {replyList.map((reply) => (
              <ReplyCard key={reply.id} reply={reply} level={0} />
            ))}
          </Stack>
        )}
      </Box>

      <Divider />

      <Stack direction="row" spacing={1} alignItems="center">
        <TextField
          value={replyValue}
          onChange={(e) => setReplyValue(e.target.value)}
          size="small"
          fullWidth
          placeholder="Write a reply..."
        />
        <Button variant="contained" size="small" onClick={() => handle_reply()}>
          Reply
        </Button>
      </Stack>
    </Paper>
  );
}
