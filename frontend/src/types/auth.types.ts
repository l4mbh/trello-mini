export interface User {
    id: string;
    email: string;
    exp?: number;
    iat?: number;
}

export interface AuthResponse {
    accessToken: string;
    id?: string;
    email?: string;
    error?: string;
}
