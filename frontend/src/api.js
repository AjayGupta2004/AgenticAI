import axios from "axios";

export const API_BASE_URL = "https://agentic-ai-self-nine.vercel.app/";

const api = axios.create({
  baseURL: API_BASE_URL,
});

export default api;
