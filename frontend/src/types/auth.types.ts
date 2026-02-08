export interface User {
    id: string;
    email: string;
    exp?: number;
    iat?: number;
    name?: string;
    github_integration?: {
        is_connected: boolean;
        github_username?: string;
        github_id?: string;
        updated_at?: string;
    };
}

export interface AuthResponse {
    accessToken: string;
    id?: string;
    email?: string;
    error?: string;
    name?: string;
}
