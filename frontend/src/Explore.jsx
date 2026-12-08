import NavBar from "./NavBar";
import Container from "./Container";
import TweetCard from "./TweetCard";
import { Pagination } from "@mui/material";
import { useState, useEffect } from "react";

import { useSnackbar } from "./Contexts/SnackBarContext";
import { explore } from "./api/tweetApi";
export default function Explore() {
  const { showSnackbar } = useSnackbar();
  const [arr, setArr] = useState([]);

  const [page, setPage] = useState(1);
  async function handle_explore(page = 1) {
    try {
      const data = await explore(page);
      setArr(data.results);
    } catch (error) {
      showSnackbar(error?.response?.detail || "Failed to get Tweets");
    }
  }

  useEffect(() => {
    handle_explore(page);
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
          return <TweetCard tweet={ele} key={ele.id} followAction="follow" />;
        })}
      </Container>
    </>
  );
}
