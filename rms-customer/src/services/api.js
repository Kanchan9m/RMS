import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080",
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach JWT token to authenticated requests
api.interceptors.request.use(
    (config) => {
        // const token = localStorage.getItem("accessToken");
        const authData = JSON.parse(
            localStorage.getItem("rms-customer-auth") || "null"
        );

        const token = authData?.token;

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // console.log("Logged-in email:", authData?.email);
console.log("Token being sent:", token);
console.log("Request URL:", config.url);

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;