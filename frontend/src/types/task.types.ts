export interface GithubAttachment {
    id: string | number;
    type: 'issue' | 'pr' | 'commit' | 'branch' | 'repo';
    repo_full_name: string;
    number?: number;
    sha?: string;
    title: string;
    url: string;
    state?: string;
}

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
    githubAttachments?: GithubAttachment[];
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
    githubAttachments?: GithubAttachment[];
    dueDate?: Date | string;
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    status?: 'new' | 'todo' | 'in-progress' | 'done';
    attachments?: string[];
    githubAttachments?: GithubAttachment[];
    dueDate?: Date | string;
}

export interface AssignMemberPayload {
    memberId: string;
}

export interface CreateCommentPayload {
    content: string;
}
