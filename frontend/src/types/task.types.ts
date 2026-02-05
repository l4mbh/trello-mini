export interface Task {
    id: string;
    cardId: string;
    ownerId: string;
    title: string;
    description?: string;
    status: 'todo' | 'in-progress' | 'done';
    assignedMembers?: string[];
    createdAt: Date | string;
    updatedAt?: Date | string;
}

export interface Comment {
    id: string;
    taskId: string;
    userId: string;
    userEmail: string;
    content: string;
    createdAt: Date | string;
}

export interface CreateTaskPayload {
    title: string;
    description?: string;
    status?: 'todo' | 'in-progress' | 'done';
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    status?: 'todo' | 'in-progress' | 'done';
}

export interface AssignMemberPayload {
    memberId: string;
}

export interface CreateCommentPayload {
    content: string;
}
