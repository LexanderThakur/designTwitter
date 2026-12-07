import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { register, login } from "./api/authApi";

const APPLE_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif';

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    bgcolor: "#fbfbfd",
    fontFamily: APPLE_FONT,
    fontSize: "0.95rem",
    transition: "background-color 0.2s ease, box-shadow 0.2s ease",
    "& fieldset": {
      borderColor: "rgba(0, 0, 0, 0.14)",
    },
    "&:hover fieldset": {
      borderColor: "rgba(0, 0, 0, 0.28)",
    },
    "&.Mui-focused": {
      bgcolor: "#ffffff",
      boxShadow: "0 0 0 4px rgba(0, 113, 227, 0.14)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#0071e3",
      borderWidth: "1.5px",
    },
  },
  "& .MuiInputLabel-root": {
    fontFamily: APPLE_FONT,
    color: "#6e6e73",
    "&.Mui-focused": {
      color: "#0071e3",
    },
  },
};

export default function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAuth(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = isLogin
        ? await login(email, password)
        : await register(email, password, handle);

      localStorage.setItem("token", data.token);
      navigate("/");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Authentication failed. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function handleToggleMode() {
    setIsLogin((prev) => !prev);
    setError("");
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "#f5f5f7",
        fontFamily: APPLE_FONT,
        px: 2,
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3.5, sm: 4.5 },
            borderRadius: "20px",
            bgcolor: "#ffffff",
            border: "1px solid rgba(0, 0, 0, 0.08)",
            boxShadow: "0 16px 40px rgba(0, 0, 0, 0.06)",
          }}
        >
          <Stack spacing={3}>
            <Box textAlign="center">
              <Typography
                variant="h5"
                sx={{
                  fontFamily: APPLE_FONT,
                  fontWeight: 600,
                  letterSpacing: "-0.025em",
                  color: "#1d1d1f",
                }}
              >
                {isLogin ? "Sign in to Twitter" : "Create your account"}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: APPLE_FONT,
                  color: "#6e6e73",
                  mt: 0.75,
                }}
              >
                {isLogin
                  ? "Enter your details to continue."
                  : "Set up your handle and password."}
              </Typography>
            </Box>

            {error && (
              <Alert
                severity="error"
                sx={{
                  borderRadius: "12px",
                  fontFamily: APPLE_FONT,
                }}
              >
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleAuth}>
              <Stack spacing={2}>
                {!isLogin && (
                  <TextField
                    label="Handle"
                    placeholder="@username"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    required
                    fullWidth
                    sx={inputSx}
                  />
                )}

                <TextField
                  label="Email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  fullWidth
                  sx={inputSx}
                />

                <TextField
                  label="Password"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  fullWidth
                  sx={inputSx}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  disableElevation
                  sx={{
                    mt: 1,
                    py: 1.35,
                    borderRadius: "980px",
                    bgcolor: "#0071e3",
                    fontFamily: APPLE_FONT,
                    fontSize: "0.95rem",
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    textTransform: "none",
                    transition:
                      "background-color 0.2s ease, transform 0.1s ease",
                    "&:hover": {
                      bgcolor: "#0077ed",
                    },
                    "&:active": {
                      transform: "scale(0.99)",
                    },
                  }}
                >
                  {loading
                    ? isLogin
                      ? "Signing in..."
                      : "Creating account..."
                    : isLogin
                      ? "Continue"
                      : "Create Account"}
                </Button>
              </Stack>
            </Box>

            <Divider sx={{ borderColor: "rgba(0, 0, 0, 0.08)" }} />

            <Stack
              direction="row"
              justifyContent="center"
              alignItems="center"
              spacing={0.5}
            >
              <Typography
                variant="body2"
                sx={{ fontFamily: APPLE_FONT, color: "#6e6e73" }}
              >
                {isLogin ? "New here?" : "Already have an account?"}
              </Typography>
              <Button
                variant="text"
                size="small"
                onClick={handleToggleMode}
                sx={{
                  fontFamily: APPLE_FONT,
                  color: "#0071e3",
                  textTransform: "none",
                  fontWeight: 500,
                  "&:hover": {
                    bgcolor: "transparent",
                    textDecoration: "underline",
                  },
                }}
              >
                {isLogin ? "Create account" : "Sign in"}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
