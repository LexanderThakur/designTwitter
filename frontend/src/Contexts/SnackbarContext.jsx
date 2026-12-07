import * as React from "react";

import Snackbar from "@mui/material/Snackbar";

import Slide from "@mui/material/Slide";

import { useContext, useState, createContext } from "react";

const SnackbarContext = createContext();

function SlideTransition(props) {
  return <Slide {...props} direction="left" />;
}

export default function SnackbarP({ children }) {
  const [state, setState] = React.useState({
    open: false,
    message: "default snackbar message",
  });

  function showSnackbar(message = "default message") {
    setState({
      open: true,
      message: message,
    });
  }

  const handleClose = () => {
    setState({
      ...state,
      open: false,
    });
  };

  return (
    <SnackbarContext value={{ showSnackbar }}>
      {children}

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        open={state.open}
        onClose={handleClose}
        slots={{ transition: SlideTransition }}
        slotProps={{
          content: {
            sx: {
              bgcolor: "#ffffff",
              color: "#000000",
              boxShadow: 3, // optional, helps it stand out on a light page
            },
          },
        }}
        message={state.message}
        key={state.message}
        autoHideDuration={1200}
      />
    </SnackbarContext>
  );
}

export function useSnackbar() {
  return useContext(SnackbarContext);
}
