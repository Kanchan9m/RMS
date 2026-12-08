import axios from "axios";

const API_URL = "http://localhost:8080";

export const loginUser = async (email, password) => {
  const response = await axios.post(`${API_URL}/rms/signin`, {
    email,
    password,
  });

  return response.data;
};

export const registerUser = async (userData) => {
  const response = await axios.post(
    `${API_URL}/rms/customer/auth/register`,
    userData
  );

  return response.data;
};

export const verifyCustomerEmail = async (email, otp) => {
  const response = await axios.post(
    `${API_URL}/rms/customer/auth/verify-email`,
    null,
    {
      params: { email, otp },
    }
  );

  return response.data;
};

export const resendCustomerOtp = async (email) => {
  const response = await axios.post(
    `${API_URL}/rms/customer/auth/resend-verification`,
    null,
    {
      params: { email },
    }
  );

  return response.data;
};