
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "rms-customer-auth";

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
    } catch {
      return null;
    }
  });

  const login = (response) => {
    const authData = {
      id: response.id,
      token: response.jwtToken || response.accessToken || response.token,
      refreshToken: response.refreshToken,
      username: response.username,
      email: response.email,
      role: response.role,
    };

    setAuth(authData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
  };

  const logout = () => {
    setAuth(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        auth,
        user: auth,
        token: auth?.token || null,
        isAuthenticated: Boolean(auth?.token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
