import { Container as MuiContainer, Pagination, Stack } from "@mui/material";

export default function Container({ children }) {
  return (
    <MuiContainer
      maxWidth="sm"
      sx={{
        py: 3,
        minHeight: "calc(100vh - 56px)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Stack spacing={2} sx={{ flexGrow: 1 }}>
        {children}
      </Stack>

      <Pagination count={10} sx={{ mt: 3, alignSelf: "center" }} />
    </MuiContainer>
  );
}
