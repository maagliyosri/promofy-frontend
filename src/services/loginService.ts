import axios from "axios";

const API_URL = "http://localhost:8080/api/v1/auth";

export const loginUser = async (email: string, password: string) => {
  const response = await axios.post(`${API_URL}/authenticate`, {
    email,
    password,
  });
  return response.data; // expect JWT token + maybe roles
};