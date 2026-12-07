import api from "./axios";

const createTweet = async (content) => {
  const response = await api.post("/tweets/", {
    content,
  });
};
