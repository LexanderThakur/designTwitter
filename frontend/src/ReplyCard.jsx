import { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { createTweet, get_replies } from "./api/tweetApi";
import { useSnackbar } from "./Contexts/SnackBarContext";

const MAX_INDENT_LEVEL = 5;
const INDENT_STEP = 2.5;

export default function ReplyCard({ reply, level = 0 }) {
  const { showSnackbar } = useSnackbar();
  const [replies, setReplies] = useState([]);
  const [showReplies, setShowReplies] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  const indentLevel = Math.min(level, MAX_INDENT_LEVEL);
  const handle = reply.user?.handle || "user";
  const createdDate = reply.created_at ? reply.created_at.split("T")[0] : "";

  async function handle_get_replies() {
    try {
      const data = await get_replies(reply.id);
      if (!data || data.length === 0) {
        showSnackbar("No replies yet");
        return;
      }
      setReplies(data);
      setShowReplies(true);
    } catch (error) {
      console.log(error);
      showSnackbar(error?.response?.detail || "Failed to fetch replies");
    }
  }

  function handleToggleReplies() {
    if (showReplies) {
      setShowReplies(false);
      return;
    }
    handle_get_replies();
  }

  async function handle_reply(e) {
    e?.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) {
      showSnackbar("Cant make empty reply");
      return;
    }

    try {
      await createTweet(trimmed, reply.id);
      setReplyText("");
      setReplyOpen(false);
      await handle_get_replies();
      showSnackbar("Replied Succesfully");
    } catch (error) {
      console.log(error);
      showSnackbar(error?.response?.detail || "Failed to reply.");
    }
  }

  return (
    <Stack useFlexGap spacing={1}>
      <Box
        sx={{
          ml: indentLevel * INDENT_STEP,
          pl: indentLevel > 0 ? 1.5 : 0,
          borderLeft: indentLevel > 0 ? "2px solid" : "none",
          borderColor: "divider",
          py: 0.5,
        }}
      >
        <Stack useFlexGap spacing={0.75}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Avatar sx={{ width: 24, height: 24, fontSize: "0.75rem" }}>
            {handle.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="subtitle2">{handle}</Typography>
          {createdDate && (
            <Typography variant="caption" color="text.secondary">
              {createdDate}
            </Typography>
          )}
        </Stack>

        <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>
          {reply.content}
        </Typography>

        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            size="small"
            sx={{ minWidth: 0, px: 0.5 }}
            onClick={() => setReplyOpen((prev) => !prev)}
          >
            Reply
          </Button>
          <Button
            size="small"
            sx={{ minWidth: 0, px: 0.5 }}
            onClick={handleToggleReplies}
          >
            {showReplies ? "Hide replies" : "View replies"}
          </Button>
        </Stack>

        {replyOpen && (
          <Stack
            component="form"
            onSubmit={handle_reply}
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{ pt: 0.5 }}
          >
            <TextField
              size="small"
              fullWidth
              placeholder={`Reply to @${handle}...`}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              slotProps={{
                input: {
                  sx: { fontSize: "0.85rem" },
                },
              }}
            />
            <Button
              type="submit"
              size="small"
              variant="contained"
              disabled={!replyText.trim()}
            >
              Send
            </Button>
          </Stack>
        )}
        </Stack>
      </Box>

      {showReplies && replies.length > 0 && (
        <Stack useFlexGap spacing={1}>
          {replies.map((childReply) => (
            <ReplyCard
              key={childReply.id}
              reply={childReply}
              level={level + 1}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
