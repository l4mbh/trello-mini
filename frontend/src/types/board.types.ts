export interface Member {
    id: string;
    email: string;
}

export interface Board {
    id: string;
    name: string;
    description?: string;
    members?: Member[];
    userId?: string; // board owner id
    createdAt?: any;
    updatedAt?: any;
}
