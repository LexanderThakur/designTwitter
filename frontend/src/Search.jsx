import NavBar from "./NavBar";
import Container from "./Container";
import TweetCard from "./TweetCard";
import { TextField, Stack, InputAdornment } from "@mui/material";
import { useState, useEffect } from "react";
import SearchIcon from "@mui/icons-material/Search";
import { useSnackbar } from "./Contexts/SnackBarContext";
import { search } from "./api/tweetApi";

export default function Search() {
  const [searchKey, setSearchKey] = useState("");
  const [arr, setArr] = useState([]);
  const { showSnackbar } = useSnackbar();

  async function handle_search(q = searchKey) {
    const trimmed = q.trim();
    if (!trimmed) {
      setArr([]);
      return;
    }
    try {
      const data = await search(trimmed);
      setArr(data);
    } catch (error) {
      showSnackbar(
        error?.response?.data?.detail ||
          error?.response?.detail ||
          "Failed to search Tweets",
      );
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      handle_search(searchKey);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchKey]);

  return (
    <>
      <NavBar></NavBar>
      <Stack
        sx={{
          alignItems: "center",
          justifyContent: "center",
          mt: 2,
          width: "100%",
        }}
      >
        <TextField
          sx={{ width: "40%" }}
          value={searchKey}
          onChange={(e) => setSearchKey(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handle_search(searchKey);
            }
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
          placeholder="Search for tweets"
        />
      </Stack>

      <Container>
        {arr.map((ele) => {
          return <TweetCard tweet={ele} key={ele.id} />;
        })}
      </Container>
    </>
  );
}
