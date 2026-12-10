import api from "./axios";

export const createTweet = async (content, parent = null) => {
  const response = await api.post("/tweets/", {
    content,
    parent: parent,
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
export const mine = async (page = 1) => {
  const response = await api.get("/tweets/my/", {
    params: {
      page: page,
    },
  });

  return response.data;
};

export const editTweet = async (tweetId, content) => {
  await api.patch(`/tweets/${tweetId}/`, { content });
};

export const deleteTweet = async (tweetId) => {
  await api.delete(`/tweets/${tweetId}/`);
};

export const get_replies = async (tweetId) => {
  const response = await api.get("/tweets/replies/", {
    params: {
      tweet: tweetId,
    },
  });
  return response.data.replies;
};
