import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const getAuthHeader = () => {
    const token = localStorage.getItem('accessToken');
    return { headers: { Authorization: `Bearer ${token}` } };
};

export const invitationService = {
    async acceptInvitation(boardId: string, inviteId: string, status: 'accepted' | 'declined', notificationId: string) {
        const response = await axios.post(
            `${API_URL}/boards/${boardId}/invite/accept`,
            { inviteId, status, notificationId },
            getAuthHeader()
        );
        return response.data;
    },

    async getMyInvitations() {
        const response = await axios.get(`${API_URL}/boards/invitations`, getAuthHeader());
        return response.data.invitations;
    }
};
