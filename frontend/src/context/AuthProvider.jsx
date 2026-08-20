
import { useState } from "react";
import api from "../services/api";
import { AuthContext } from "./AuthContext";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  const [user, setUser] = useState(null);

  const login = async (email, password) => {
    const response = await api.post("/users/login", {
      email,
      password,
    });

    const receivedToken = response.data.token;

   
    setToken(receivedToken);

    localStorage.setItem("token", receivedToken);

    setUser({
      email,
    });

    return response.data;
  };

 
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
  };

  
  const isAuthenticated = Boolean(token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}