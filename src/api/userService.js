import api from "./axios";

export const getAllUsers = () => api.get("/users");

export const getUserById = (userId) => api.get(`/users/${userId}`);
