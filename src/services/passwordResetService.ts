import axios from "axios";

const API_URL = "http://localhost:8080/api/v1/auth";

export const forgotPassword = async (email: string) => {
  try {
    const response = await axios.post(`${API_URL}/forgot-password`, {
      email,
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: "Failed to send reset email" };
  }
};

export const resetPassword = async (token: string, newPassword: string) => {
  try {
    const response = await axios.post(`${API_URL}/reset-password`, {
      token,
      newPassword,
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: "Failed to reset password" };
  }
};