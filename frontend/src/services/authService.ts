import axios from 'axios';

const API_URL = 'http://localhost:5000/auth';

export const authService = {
    sendVerificationCode: async (email: string) => {
        const response = await axios.post(`${API_URL}/send-code`, { email });
        return response.data;
    },

    signup: async (email: string, verificationCode: string) => {
        const response = await axios.post(`${API_URL}/signup`, { email, verificationCode });
        if (response.data.accessToken) {
            localStorage.setItem('accessToken', response.data.accessToken);
        }
        return response.data;
    },

    signin: async (email: string, verificationCode: string) => {
        const response = await axios.post(`${API_URL}/signin`, { email, verificationCode });
        if (response.data.accessToken) {
            localStorage.setItem('accessToken', response.data.accessToken);
        }
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('accessToken');
    },

    getCurrentUser: () => {
        return localStorage.getItem('accessToken');
    }
};
