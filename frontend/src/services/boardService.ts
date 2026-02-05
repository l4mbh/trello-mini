import axios from 'axios';
import type { Board } from '../types/board.types';
import { utils } from './utils';

const API_URL = import.meta.env.VITE_API_URL;

export const boardService = {
    getAllBoards: async (): Promise<Board[]> => {
        const response = await axios.get(`${API_URL}/boards`, utils.getAuthHeader());
        return response.data;
    },

    createBoard: async (name: string, description?: string): Promise<Board> => {
        const response = await axios.post(`${API_URL}/boards`, { name, description }, utils.getAuthHeader());
        return response.data;
    },

    getBoardById: async (id: string): Promise<Board> => {
        const response = await axios.get(`${API_URL}/boards/${id}`, utils.getAuthHeader());
        return response.data;
    },

    updateBoard: async (id: string, name: string, description?: string): Promise<Board> => {
        const response = await axios.put(`${API_URL}/boards/${id}`, { name, description }, utils.getAuthHeader());
        return response.data;
    },

    deleteBoard: async (id: string): Promise<void> => {
        await axios.delete(`${API_URL}/boards/${id}`, utils.getAuthHeader());
    },

    inviteMember: async (boardId: string, email: string) => {
        const response = await axios.post(`${API_URL}/boards/${boardId}/invite`, { emailMember: email }, utils.getAuthHeader());
        return response.data;
    }
};
