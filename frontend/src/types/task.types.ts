export interface Task {
    id: string;
    cardId: string;
    ownerId: string;
    ownerEmail?: string;
    title: string;
    description?: string;
    status: 'new' | 'todo' | 'in-progress' | 'done';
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
    status?: 'new' | 'todo' | 'in-progress' | 'done';
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    status?: 'new' | 'todo' | 'in-progress' | 'done';
}

export interface AssignMemberPayload {
    memberId: string;
}

export interface CreateCommentPayload {
    content: string;
}
