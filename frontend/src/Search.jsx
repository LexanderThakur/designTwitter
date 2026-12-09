import NavBar from "./NavBar";
import Container from "./Container";
import TweetCard from "./TweetCard";
import { Pagination, TextField, Stack, InputAdornment } from "@mui/material";
import { useState, useEffect } from "react";
import SearchIcon from "@mui/icons-material/Search";
import { useSnackbar } from "./Contexts/SnackBarContext";

export default function Search() {
  const [searchKey, setSearchKey] = useState("");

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

      <Container></Container>
    </>
  );
}
