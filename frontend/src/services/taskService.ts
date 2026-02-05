import axios from 'axios';
import type {
    Task,
    Comment,
    CreateTaskPayload,
    UpdateTaskPayload,
    CreateCommentPayload
} from '../types/task.types';
import { utils } from './utils';

const API_URL = import.meta.env.VITE_API_URL;

export const taskService = {
    getTasks: async (boardId: string, cardId: string): Promise<Task[]> => {
        const response = await axios.get(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks`,
            utils.getAuthHeader()
        );
        return response.data;
    },

    getTaskById: async (boardId: string, cardId: string, taskId: string): Promise<Task> => {
        const response = await axios.get(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}`,
            utils.getAuthHeader()
        );
        return response.data;
    },

    createTask: async (boardId: string, cardId: string, payload: CreateTaskPayload): Promise<Task> => {
        const response = await axios.post(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks`,
            payload,
            utils.getAuthHeader()
        );
        return response.data;
    },

    updateTask: async (
        boardId: string,
        cardId: string,
        taskId: string,
        payload: UpdateTaskPayload
    ): Promise<Task> => {
        const response = await axios.put(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}`,
            payload,
            utils.getAuthHeader()
        );
        return response.data;
    },

    deleteTask: async (boardId: string, cardId: string, taskId: string): Promise<void> => {
        await axios.delete(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}`,
            utils.getAuthHeader()
        );
    },

    assignMember: async (
        boardId: string,
        cardId: string,
        taskId: string,
        memberId: string
    ): Promise<void> => {
        await axios.post(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}/assign`,
            { memberId },
            utils.getAuthHeader()
        );
    },

    getAssignedMembers: async (
        boardId: string,
        cardId: string,
        taskId: string
    ): Promise<string[]> => {
        const response = await axios.get(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}/assign`,
            utils.getAuthHeader()
        );
        // Backend returns array of {taskId, memberId}, extract memberIds
        return response.data.map((item: { taskId: string; memberId: string }) => item.memberId);
    },

    unassignMember: async (
        boardId: string,
        cardId: string,
        taskId: string,
        memberId: string
    ): Promise<void> => {
        await axios.delete(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}/assign/${memberId}`,
            utils.getAuthHeader()
        );
    },

    addComment: async (
        boardId: string,
        cardId: string,
        taskId: string,
        payload: CreateCommentPayload
    ): Promise<Comment> => {
        const response = await axios.post(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}/comments`,
            payload,
            utils.getAuthHeader()
        );
        return response.data;
    },

    getComments: async (
        boardId: string,
        cardId: string,
        taskId: string
    ): Promise<Comment[]> => {
        const response = await axios.get(
            `${API_URL}/boards/${boardId}/cards/${cardId}/tasks/${taskId}/comments`,
            utils.getAuthHeader()
        );
        return response.data;
    }
};
