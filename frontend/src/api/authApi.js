import api from "./axios";

export const me = async () => {
  const response = await api.get("users/me/");
  return response.data;
};

export const register = async (email, password, handle) => {
  const response = await api.post("users/register/", {
    email,
    password,
    handle,
  });
  return response.data;
};

export const login = async (email, password) => {
  const response = await api.post("users/login/", {
    email,
    password,
  });
  return response.data;
};
