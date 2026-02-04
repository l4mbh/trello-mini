import axios from 'axios';
import type { Board } from '../types/board.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/boards';

// Helper to get auth header
const getAuthHeader = () => {
    const token = localStorage.getItem('accessToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const boardService = {
    getAllBoards: async (): Promise<Board[]> => {
        const response = await axios.get(API_URL, getAuthHeader());
        return response.data;
    },

    createBoard: async (name: string, description?: string): Promise<Board> => {
        const response = await axios.post(API_URL, { name, description }, getAuthHeader());
        return response.data;
    },

    getBoardById: async (id: string): Promise<Board> => {
        const response = await axios.get(`${API_URL}/${id}`, getAuthHeader());
        return response.data;
    },

    updateBoard: async (id: string, name: string, description?: string): Promise<Board> => {
        const response = await axios.put(`${API_URL}/${id}`, { name, description }, getAuthHeader());
        return response.data;
    },

    deleteBoard: async (id: string): Promise<void> => {
        await axios.delete(`${API_URL}/${id}`, getAuthHeader());
    },

    inviteMember: async (boardId: string, email: string) => {
        const response = await axios.post(`${API_URL}/${boardId}/invite`, { emailMember: email }, getAuthHeader());
        return response.data;
    }
};
