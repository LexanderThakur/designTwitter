import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { register, login } from "./api/authApi";

import { useSnackbar } from "./Contexts/SnackBarContext";

export default function Login() {
  const navigate = useNavigate();

  const { showSnackbar } = useSnackbar();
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
      showSnackbar("Login Success");
      navigate("/");
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.response?.data?.error ||
          err.response?.data?.email ||
          err.response?.data?.handle ||
          "Authentication failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
      }}
    >
      <Paper
        variant="outlined"
        sx={{ p: 4, width: "100%", maxWidth: 400, borderRadius: 2 }}
      >
        <form onSubmit={handleAuth}>
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={600} textAlign="center">
              {isLogin ? "Sign In" : "Create Account"}
            </Typography>

            {error && <Alert severity="error">{error}</Alert>}

            {!isLogin && (
              <TextField
                label="Handle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                required
                fullWidth
              />
            )}

            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
            />

            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
            >
              {loading ? "Please wait..." : isLogin ? "Sign In" : "Register"}
            </Button>

            <Button
              size="small"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
            >
              {isLogin
                ? "Need an account? Register"
                : "Already have an account? Sign In"}
            </Button>
          </Stack>
        </form>
      </Paper>
    </Box>
  );
}
