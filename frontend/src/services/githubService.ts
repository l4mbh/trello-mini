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
    },

    searchRepositories: async (query: string): Promise<any[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/search/repositories`, {
            params: { q: query },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data.items;
    },

    getRepoDetails: async (owner: string, repo: string): Promise<any> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/repos/${owner}/${repo}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getIssues: async (owner: string, repo: string, page = 1): Promise<any[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/repos/${owner}/${repo}/issues`, {
            params: { page, per_page: 20 },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getPullRequests: async (owner: string, repo: string, page = 1): Promise<any[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/repos/${owner}/${repo}/pulls`, {
            params: { page, per_page: 20 },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getBranches: async (owner: string, repo: string): Promise<any[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/repos/${owner}/${repo}/branches`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    getCommits: async (owner: string, repo: string, page = 1): Promise<any[]> => {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_URL}/repos/${owner}/${repo}/commits`, {
            params: { page, per_page: 20 },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },

    parseGithubLink: (url: string): { type: string; owner: string; repo: string; id?: string } | null => {
        try {
            const urlObj = new URL(url);
            if (urlObj.hostname !== 'github.com') return null;

            const parts = urlObj.pathname.split('/').filter(Boolean);
            if (parts.length < 2) return null;

            const owner = parts[0];
            const repo = parts[1];

            if (parts.length === 2) return { type: 'repo', owner, repo };

            const type = parts[2];
            const id = parts[3];

            if (type === 'issues') return { type: 'issue', owner, repo, id };
            if (type === 'pull') return { type: 'pr', owner, repo, id };
            if (type === 'commit') return { type: 'commit', owner, repo, id };
            if (type === 'tree') return { type: 'branch', owner, repo, id: parts.slice(3).join('/') };

            return { type: 'repo', owner, repo };
        } catch (e) {
            return null;
        }
    }
};
