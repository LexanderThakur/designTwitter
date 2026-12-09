import api from "./axios";

export const createTweet = async (content) => {
  const response = await api.post("/tweets/", {
    content,
  });
};

export const explore = async (page = 1) => {
  const response = await api.get("/explore/", {
    params: {
      page: page,
    },
  });

  return response.data;
};

export const feed = async (page = 1) => {
  const response = await api.get("/feed/", {
    params: {
      page: page,
    },
  });

  return response.data;
};

export const search = async (q = "") => {
  const response = await api.get("/tweets/search/", {
    params: {
      q: q,
    },
  });

  return response.data;
};
