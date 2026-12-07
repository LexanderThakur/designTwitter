import { Avatar, Button, Paper, Stack, Typography } from "@mui/material";

const DEFAULT_TWEET = {
  id: 1,
  handle: "alex",
  content: "This is a sample tweet.",
  created_at: "Just now",
  likes: 0,
};

export default function TweetCard({ tweet = DEFAULT_TWEET, onLike, onReply }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar>{tweet.handle[0].toUpperCase()}</Avatar>
          <Stack>
            <Typography variant="subtitle2">@{tweet.handle}</Typography>
            <Typography variant="caption" color="text.secondary">
              {tweet.created_at}
            </Typography>
          </Stack>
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
