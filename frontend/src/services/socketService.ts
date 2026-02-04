import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class SocketService {
    private socket: Socket | null = null;
    private isAuthenticated = false;

    connect() {
        if (!this.socket) {
            this.socket = io(SOCKET_URL, {
                transports: ['websocket'],
            });

            this.socket.on('connect', () => {
                console.log('Connected to socket server:', this.socket?.id);
                this.authenticate();
            });

            this.socket.on('disconnect', () => {
                console.log('Disconnected from socket server');
                this.isAuthenticated = false;
            });

            this.socket.on('connect_error', (err) => {
                console.error('Socket connection error:', err);
            });

            this.socket.on('authenticated', (result: { success: boolean; userId?: string; error?: string }) => {
                if (result.success) {
                    console.log('Socket authenticated for user:', result.userId);
                    this.isAuthenticated = true;
                } else {
                    console.error('Socket authentication failed:', result.error);
                    this.isAuthenticated = false;
                }
            });
        }
    }

    authenticate() {
        const token = localStorage.getItem('accessToken');
        if (token && this.socket?.connected) {
            console.log('Sending authenticate to socket...');
            this.socket.emit('authenticate', token);
        }
    }

    disconnect() {
        if (this.socket) {
            this.socket.emit('logout');
            this.socket.disconnect();
            this.socket = null;
            this.isAuthenticated = false;
        }
    }

    on(event: string, callback: (...args: any[]) => void) {
        if (this.socket) {
            this.socket.on(event, callback);
        }
    }

    off(event: string, callback?: (...args: any[]) => void) {
        if (this.socket) {
            this.socket.off(event, callback);
        }
    }

    emit(event: string, data?: any) {
        if (this.socket) {
            this.socket.emit(event, data);
        }
    }

    getSocket() {
        return this.socket;
    }

    isConnected() {
        return this.socket?.connected || false;
    }
}

const socketService = new SocketService();
export default socketService;
