
import React, { createContext, useContext, useState, useEffect } from 'react';
import { registerUser } from "../services/registerService";
import { loginUser } from "../services/loginService";
import { jwtDecode } from "jwt-decode";


interface User {
  email: string;
  role: string;
  firstname?: string;
  lastname?: string;
}

type JwtPayload = {
  fullName: string;
  sub: string; // email
  authorities: string[];
  exp: number;
  iat: number;
};
interface AuthContextType {

  
  register: (email: string, password: string, firstname: string, lastname: string) => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;

  loading: boolean;
  token: string | null;
  user: User | null;   // 👈 add this

}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);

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
const [user, setUser] = useState<User | null>(null);  // 👈 this must exist

const login = async (email: string, password: string): Promise<boolean> => {
  setLoading(true);
  try {
    const data = await loginUser(email, password);

    if (data.token) {
      localStorage.setItem("token", data.token);
      setToken(data.token);

      // Decode token to get roles
      const decoded: JwtPayload = jwtDecode(data.token);
      const roles = decoded.authorities ?? [];

      const role = roles.includes("ADMIN") ? "ADMIN" : roles[0] ?? "USER";

      setUser({
        email: decoded.sub,   // email comes from token
        role,
      });

      alert("Role: " + role);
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




  return (
  <AuthContext.Provider value={{ register, login, loading, token, user }}>
  {children}
</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};