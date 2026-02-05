import axios from 'axios';
import type { Card, CreateCardPayload, UpdateCardPayload } from '../types/card.types';
import { utils } from './utils';

const API_URL = import.meta.env.VITE_API_URL;

export const cardService = {
    getCards: async (boardId: string): Promise<Card[]> => {
        const response = await axios.get(`${API_URL}/boards/${boardId}/cards`, utils.getAuthHeader());
        return response.data;
    },

    getCardById: async (boardId: string, cardId: string): Promise<Card> => {
        const response = await axios.get(`${API_URL}/boards/${boardId}/cards/${cardId}`, utils.getAuthHeader());
        return response.data;
    },

    getCardsByUser: async (boardId: string, userId: string): Promise<Card[]> => {
        const response = await axios.get(`${API_URL}/boards/${boardId}/cards/user/${userId}`, utils.getAuthHeader());
        return response.data;
    },

    createCard: async (boardId: string, payload: CreateCardPayload): Promise<Card> => {
        const response = await axios.post(`${API_URL}/boards/${boardId}/cards`, payload, utils.getAuthHeader());
        return response.data;
    },

    updateCard: async (boardId: string, cardId: string, payload: UpdateCardPayload): Promise<Card> => {
        const response = await axios.put(`${API_URL}/boards/${boardId}/cards/${cardId}`, payload, utils.getAuthHeader());
        return response.data;
    },

    deleteCard: async (boardId: string, cardId: string): Promise<void> => {
        await axios.delete(`${API_URL}/boards/${boardId}/cards/${cardId}`, utils.getAuthHeader());
    }
};
