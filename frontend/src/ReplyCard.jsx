import { useState } from "react";
import { Avatar, Button, Stack, TextField, Typography } from "@mui/material";

const MAX_INDENT_LEVEL = 3;
const INDENT_STEP = 2;

const DEFAULT_REPLY = {
  id: 1,
  user: { id: 2, handle: "alex" },
  created_at: "2026-12-10T10:00:00Z",
  content: "This is a dummy reply!",
  likes: 3,
  replies: [],
};

export default function ReplyCard({
  reply = DEFAULT_REPLY,
  level = 0,
  onLike,
  onReply,
}) {
  const [showReplies, setShowReplies] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  const indentLevel = Math.min(level, MAX_INDENT_LEVEL);
  const handle = reply.user?.handle || "user";
  const createdDate = reply.created_at ? reply.created_at.split("T")[0] : "";
  const childCount = reply.replies?.length ?? 0;

  function handleReplySubmit(e) {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onReply?.(reply, trimmed);
    setReplyText("");
    setReplyOpen(false);
  }

  return (
    <Stack spacing={1}>
      <Stack
        spacing={0.75}
        sx={{
          ml: indentLevel * INDENT_STEP,
          pl: indentLevel > 0 ? 1.5 : 0,
          borderLeft: indentLevel > 0 ? "2px solid" : "none",
          borderColor: "divider",
          py: 0.5,
        }}
      >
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
            onClick={() => onLike?.(reply.id)}
          >
            Like ({reply.likes ?? 0})
          </Button>
          <Button
            size="small"
            sx={{ minWidth: 0, px: 0.5 }}
            onClick={() => setReplyOpen((prev) => !prev)}
          >
            Reply
          </Button>
          {childCount > 0 && (
            <Button
              size="small"
              sx={{ minWidth: 0, px: 0.5 }}
              onClick={() => setShowReplies((prev) => !prev)}
            >
              {showReplies ? "Hide replies" : `View replies (${childCount})`}
            </Button>
          )}
        </Stack>

        {replyOpen && (
          <Stack
            component="form"
            onSubmit={handleReplySubmit}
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

      {showReplies && childCount > 0 && (
        <Stack spacing={1}>
          {reply.replies.map((childReply) => (
            <ReplyCard
              key={childReply.id}
              reply={childReply}
              level={level + 1}
              onLike={onLike}
              onReply={onReply}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
