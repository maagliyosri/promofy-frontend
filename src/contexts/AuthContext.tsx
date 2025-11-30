import React, { createContext, useContext, useState, useEffect } from 'react';
import { registerUser } from "../services/registerService";
import { loginUser, logoutUser, getCurrentUser } from "../services/loginService";

interface User {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  role: string;
  roles: string[];
}

interface AuthContextType {
  register: (email: string, password: string, firstname: string, lastname: string) => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
  token: string | null;
  user: User | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(() => {
    // Initialize user from localStorage on mount
    const currentUser = getCurrentUser();
    if (currentUser.token && currentUser.email) {
      return {
        id: parseInt(currentUser.userId || '0'),
        email: currentUser.email,
        firstname: currentUser.firstname || '',
        lastname: currentUser.lastname || '',
        role: currentUser.role || 'USER',
        roles: currentUser.roles,
      };
    }
    return null;
  });

  const register = async (email: string, password: string, firstname: string, lastname: string) => {
    setLoading(true);
    try {
      const data = await registerUser(email, password, firstname, lastname);

      // if backend returns a token
      if (data.token) {
        setToken(data.token);
        localStorage.setItem("token", data.token);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      const data = await loginUser(email, password);

      if (data.token) {
        setToken(data.token);

        // Set user from response data
        const primaryRole = data.roles.includes('ADMIN') ? 'ADMIN' : 
                           data.roles.includes('OWNER') ? 'OWNER' : 'USER';

        setUser({
          id: data.userId,
          email: data.email,
          firstname: data.firstname,
          lastname: data.lastname,
          role: primaryRole,
          roles: data.roles,
        });

        console.log("Login successful. Role:", primaryRole, "Roles:", data.roles);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Login failed:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    logoutUser();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ register, login, logout, loading, token, user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};