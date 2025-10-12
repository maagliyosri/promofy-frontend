import axios from "axios";

const API_URL = "http://localhost:8080/api/v1/auth";

interface LoginResponse {
  token: string;
  userId: number;
  email: string;
  role: string;
}

export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await axios.post<LoginResponse>(`${API_URL}/authenticate`, {
    email,
    password,
  });
  
  const { token, userId, email: userEmail, role } = response.data;
  
  // Store in localStorage
  localStorage.setItem('token', token);
  localStorage.setItem('userId', userId.toString());
  localStorage.setItem('email', userEmail);
  localStorage.setItem('role', role);
  
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('email');
  localStorage.removeItem('role');
};

// Helper to get current user info
export const getCurrentUser = () => {
  return {
    token: localStorage.getItem('token'),
    userId: localStorage.getItem('userId'),
    email: localStorage.getItem('email'),
    role: localStorage.getItem('role'),
  };
};