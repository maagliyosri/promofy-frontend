import axios from "axios";

const API_URL = "http://localhost:8080/api/v1/auth";

interface LoginResponse {
  token: string;
  userId: number;
  email: string;
  firstname: string;
  lastname: string;
  roles: string[];
}

export const loginUser = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await axios.post<LoginResponse>(`${API_URL}/authenticate`, {
    email,
    password,
  });
  
  const { token, userId, email: userEmail, firstname, lastname, roles } = response.data;
  
  // Determine primary role
  const primaryRole = roles.includes('ADMIN') ? 'ADMIN' : 
                     roles.includes('OWNER') ? 'OWNER' : 'USER';
  
  // Store in localStorage
  localStorage.setItem('token', token);
  localStorage.setItem('userId', userId.toString());
  localStorage.setItem('email', userEmail);
  localStorage.setItem('role', primaryRole);
  localStorage.setItem('firstname', firstname);
  localStorage.setItem('lastname', lastname);
  localStorage.setItem('roles', JSON.stringify(roles));
  
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('email');
  localStorage.removeItem('role');
  localStorage.removeItem('firstname');
  localStorage.removeItem('lastname');
  localStorage.removeItem('roles');
};

// Helper to get current user info
export const getCurrentUser = () => {
  const rolesStr = localStorage.getItem('roles');
  return {
    token: localStorage.getItem('token'),
    userId: localStorage.getItem('userId'),
    email: localStorage.getItem('email'),
    role: localStorage.getItem('role'),
    firstname: localStorage.getItem('firstname'),
    lastname: localStorage.getItem('lastname'),
    roles: rolesStr ? JSON.parse(rolesStr) : [],
  };
};