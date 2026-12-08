import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem("user");

        return storedUser
            ? JSON.parse(storedUser)
            : null;
    });

    const [accessToken, setAccessToken] = useState(() => {
        return localStorage.getItem("accessToken");
    });

    const [refreshToken, setRefreshToken] = useState(() => {
        return localStorage.getItem("refreshToken");
    });


    const login = (loginResponse) => {

        const userData = {
            id: loginResponse.id,
            username: loginResponse.username,
            email: loginResponse.email,
            role: loginResponse.role,
        };

        setUser(userData);
        setAccessToken(loginResponse.jwtToken);
        setRefreshToken(loginResponse.refreshToken);

        localStorage.setItem(
            "user",
            JSON.stringify(userData)
        );

        localStorage.setItem(
            "accessToken",
            loginResponse.jwtToken
        );

        localStorage.setItem(
            "refreshToken",
            loginResponse.refreshToken
        );
    };


    const logout = () => {

        setUser(null);
        setAccessToken(null);
        setRefreshToken(null);

        localStorage.removeItem("user");
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
    };


    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                refreshToken,
                login,
                logout,
                isAuthenticated: !!accessToken,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}


export function useAuth() {
    return useContext(AuthContext);
}