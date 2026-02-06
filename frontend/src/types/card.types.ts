export interface Card {
    id: string;
    boardId: string;
    name: string;
    description: string;
    userId: string;
    tasksCount: number;
    createdAt: Date | string;
    updatedAt?: Date | string;
}

export interface CreateCardPayload {
    name: string;
    description: string;
}

export interface UpdateCardPayload {
    name?: string;
    description?: string;
}
