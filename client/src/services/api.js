
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Automatically attach login token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Authentication APIs
export const registerUser = (data) =>
  API.post("/auth/register", data);

export const loginUser = (data) =>
  API.post("/auth/login", data);

// Task APIs
export const getTasks = () => API.get("/task");

export const addTask = (task) =>
  API.post("/task", task);

export const updateTask = (id, task) =>
  API.put(`/task/${id}`, task);

export const deleteTask = (id) =>
  API.delete(`/task/${id}`);

export default API;
