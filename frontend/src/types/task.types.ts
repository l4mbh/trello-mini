export interface Task {
    id: string;
    cardId: string;
    ownerId: string;
    ownerEmail?: string;
    title: string;
    description?: string;
    status: 'new' | 'todo' | 'in-progress' | 'done';
    assignedMembers?: string[];
    position?: number;
    createdAt: Date | string;
    updatedAt?: Date | string;
    attachments?: string[];
    dueDate?: Date | string;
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
    attachments?: string[];
    dueDate?: Date | string;
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    status?: 'new' | 'todo' | 'in-progress' | 'done';
    attachments?: string[];
    dueDate?: Date | string;
}

export interface AssignMemberPayload {
    memberId: string;
}

export interface CreateCommentPayload {
    content: string;
}
