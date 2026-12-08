import api from "./axios";

export const followUser = async (followeeId) => {
  const response = await api.post(`/users/follow/${followeeId}/`);
  return response.data;
};

export const unfollowUser = async (followeeId) => {
  const response = await api.delete(`/users/unfollow/${followeeId}/`);
  return response.data;
};
