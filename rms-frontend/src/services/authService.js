import api from "./api";

export const loginUser = async (email, password) => {
    const response = await api.post("/rms/signin", {
        email,
        password,
    });

    return response.data;
};

export const refreshAccessToken = async (refreshToken) => {
    const response = await api.post("/rms/refresh", {
        refreshToken,
    });

    return response.data;
};

export const registerOwner = async (ownerData) => {
    const response = await api.post(
        "/rms/owner/register",
        ownerData
    );

    return response.data;
};

export const verifyOwnerEmail = async (email, otp) => {
    const response = await api.post(
        "/rms/owner/verify-email",
        null,
        {
            params: {
                email,
                otp,
            },
        }
    );

    return response.data;
};

export const resendVerificationOtp = async (email) => {
    const response = await api.post(
        "/rms/owner/resend-verification",
        null,
        {
            params: {
                email,
            },
        }
    );

    return response.data;
};