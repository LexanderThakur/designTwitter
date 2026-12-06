import { useState, useEffect } from "react";
import api from "./api/axios";
import { useNavigate } from "react-router-dom";
import { me } from "./api/authApi";
import { Navigate } from "react-router-dom";
export default function Protected({ children }) {
  const [login, setLogin] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await me();
        setLogin(true);
      } catch (error) {
        console.log(error);
        setLogin(false);
      }
    };
    checkAuth();
  }, []);

  if (login === null) {
    return <p>Loading</p>;
  }

  if (login === false) {
    return <Navigate to="/login" replace />;
  }
  if (login === true) {
    return children;
  }
}
