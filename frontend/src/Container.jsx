import { Container as MuiContainer, Stack } from "@mui/material";

export default function Container({ children, footer }) {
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
      {footer}
    </MuiContainer>
  );
}
