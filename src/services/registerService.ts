import axios from "axios";

const API_URL = "http://localhost:8080/api/v1/auth"; // backend base

// Register user
export const registerUser = async (email: string, password: string, firstname: string, lastname: string) => {
  try {
    const response = await axios.post(`${API_URL}/register`, {
      email,
      password,
      firstname,
      lastname,
      roles: ["USER"] // default role for registration
    });

    return response.data; // return token or success message
  } catch (error: any) {
    throw error.response?.data || { message: "Registration failed" };
  }
};

// Register admin
export const registerAdmin = async (
  email: string,
  password: string,
  firstname: string,
  lastname: string
) => {
  try {
    const response = await axios.post(`${API_URL}/register`, {
      email,
      password,
      firstname,
      lastname,
      roles: ["ADMIN"], // 👈 here we set ADMIN instead of USER
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: "Admin registration failed" };
  }
};

// Register admin
export const registerOwner = async (
  email: string,
  password: string,
  firstname: string,
  lastname: string
) => {
  try {
    const response = await axios.post(`${API_URL}/register`, {
      email,
      password,
      firstname,
      lastname,
      roles: ["Owner"], // 👈 here we set Owner instead of USER
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: "Admin registration failed" };
  }
};

