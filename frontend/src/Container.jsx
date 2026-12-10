import { createContext, useContext, useState } from "react";
import { Container as MuiContainer, Stack } from "@mui/material";
import ReplyContainer from "./ReplyContainer";

export const ReplyContext = createContext(null);

export function useReply() {
  return useContext(ReplyContext);
}

export default function Container({ children, footer }) {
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
        <Stack
          spacing={2}
          sx={{ flexGrow: 1, width: "100%", maxWidth: "sm", mx: "auto" }}
        >
          {children}
        </Stack>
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
