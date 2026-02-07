import axios from 'axios';
import { type User } from '../types/auth.types';

const API_URL = 'http://localhost:5000/users';

export const userService = {
    getUser: async (id: string): Promise<User> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    },

    updateUser: async (id: string, data: Partial<User>): Promise<User> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.put(`${API_URL}/${id}`, data, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    }
};
