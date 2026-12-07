import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import api from "./api/axios";
import { useSnackbar } from "./Contexts/SnackBarContext";
export default function Tweet({ open, onClose }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { showSnackbar } = useSnackbar();
  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim()) return;

    setError("");
    setLoading(true);

    try {
      await api.post("tweets/", { content: content.trim() });
      setContent("");
      showSnackbar("Tweet is Live!");
      onClose();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.detail ||
          "Failed to post tweet.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>New Tweet</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          <TextField
            autoFocus
            multiline
            rows={4}
            fullWidth
            placeholder="What's happening?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            inputProps={{ maxLength: 255 }}
            helperText={`${content.length}/255`}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || !content.trim()}
          >
            {loading ? "Posting..." : "Tweet"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
