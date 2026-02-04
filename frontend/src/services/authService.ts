import axios from 'axios';

import { jwtDecode } from 'jwt-decode';
import type { User, AuthResponse } from '../types/auth.types';

const API_URL = 'http://localhost:5000/auth';

export const authService = {
    sendVerificationCode: async (email: string): Promise<AuthResponse> => {
        const response = await axios.post(`${API_URL}/send-code`, { email });
        return response.data;
    },

    signup: async (email: string, verificationCode: string): Promise<AuthResponse> => {
        const response = await axios.post(`${API_URL}/signup`, { email, verificationCode });
        if (response.data.accessToken) {
            localStorage.setItem('accessToken', response.data.accessToken);
        }
        return response.data;
    },

    signin: async (email: string, verificationCode: string): Promise<AuthResponse> => {
        const response = await axios.post(`${API_URL}/signin`, { email, verificationCode });
        if (response.data.accessToken) {
            localStorage.setItem('accessToken', response.data.accessToken);
        }
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('accessToken');
    },

    getCurrentUser: (): User | null => {
        const token = localStorage.getItem('accessToken');
        if (!token) return null;
        try {
            return jwtDecode<User>(token);
        } catch (error) {
            console.error("Invalid token", error);
            return null;
        }
    }
};
