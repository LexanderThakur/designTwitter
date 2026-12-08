import { Pagination } from "@mui/material";
import NavBar from "./NavBar";
import Container from "./Container";
import TweetCard from "./TweetCard";
import { feed } from "./api/tweetApi";
import { useState, useEffect } from "react";
import { useSnackbar } from "./Contexts/SnackBarContext";
export default function Home() {
  const [page, setPage] = useState(1);

  const { showSnackbar } = useSnackbar();
  const [arr, setArr] = useState([]);

  async function handle_feed(page = 1) {
    try {
      const data = await feed(page);
      setArr(data.results);
    } catch (error) {
      showSnackbar(error?.response?.detail || "Failed to get Tweets");
    }
  }
  useEffect(() => {
    handle_feed();
  }, [page]);

  return (
    <>
      <NavBar />
      <Container
        footer={
          <Pagination
            count={10}
            page={page}
            onChange={(_, value) => setPage(value)}
            sx={{ mt: 3, alignSelf: "center" }}
          />
        }
      >
        {arr.map((ele) => {
          return <TweetCard tweet={ele} key={ele.id} followAction="unfollow" />;
        })}
      </Container>
    </>
  );
}
