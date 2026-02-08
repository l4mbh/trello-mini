import axios from 'axios';
import { type User } from '../types/auth.types';

const HOST = import.meta.env.VITE_API_URL;
const API_URL = `${HOST}/api/github`;

export const githubService = {
    connect: async (): Promise<{ url: string }> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/connect`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    },

    disconnect: async (): Promise<{ success: true }> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.post(`${API_URL}/disconnect`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    },

    handleCallback: async (code: string): Promise<{ success: boolean; githubUser: any }> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.post(`${API_URL}/callback`, { code }, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    }
};
