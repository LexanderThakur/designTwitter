import { Pagination } from "@mui/material";
import NavBar from "./NavBar";
import Container from "./Container";
import TweetCard from "./TweetCard";
import { mine } from "./api/tweetApi";
import { useState, useEffect } from "react";
import { useSnackbar } from "./Contexts/SnackBarContext";
export default function Profile() {
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const { showSnackbar } = useSnackbar();
  const [arr, setArr] = useState([]);

  async function handle_mine() {
    try {
      const data = await mine(page);

      setArr(data.results);
      setTotalPages(data.total_pages);
    } catch (error) {
      console.log(error);
      showSnackbar(error?.response?.detail || "Failed to Fetch");
    }
  }

  useEffect(() => {
    handle_mine();
  }, [page]);

  function handleTweetUpdated(tweetId, content) {
    setArr((prev) =>
      prev.map((tweet) => (tweet.id === tweetId ? { ...tweet, content } : tweet)),
    );
  }

  function handleTweetDeleted(tweetId) {
    setArr((prev) => prev.filter((tweet) => tweet.id !== tweetId));
  }

  return (
    <>
      <NavBar />
      <Container
        footer={
          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, value) => setPage(value)}
            sx={{ mt: 3, alignSelf: "center" }}
          />
        }
      >
        {arr.map((ele) => {
          return (
            <TweetCard
              tweet={ele}
              key={ele.id}
              isOwner
              onUpdated={handleTweetUpdated}
              onDeleted={handleTweetDeleted}
            />
          );
        })}
      </Container>
    </>
  );
}
