import React, { useState, useEffect } from 'react';
import { Modal, Avatar, Button, Input, List, Typography, Card, Space, Divider, message, Spin } from 'antd';
import {
    BranchesOutlined,
    PullRequestOutlined,
    IssuesCloseOutlined,
    CodeOutlined,
    PlusOutlined,
    EditOutlined,
    CheckOutlined,
    CloseOutlined
} from '@ant-design/icons';
import type { Task, Comment } from '../../types/task.types';
import { taskService } from '../../services/taskService';
import CardMembersModal from './CardMembersModal';
import AssignedMembersModal from './AssignedMembersModal';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

interface TaskDetailProps {
    task: Task | null;
    open: boolean;
    onClose: () => void;
    boardId?: string;
    cardId?: string;
}

interface User {
    id: string;
    name: string;
    email: string;
    avatar: string;
}

const TaskDetail: React.FC<TaskDetailProps> = ({ task, open, onClose, boardId, cardId }) => {
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState<Comment[]>([]);
    const [assignedMembers, setAssignedMembers] = useState<string[]>([]);
    const [isCardMembersModalOpen, setIsCardMembersModalOpen] = useState(false);
    const [isAssignedUsersModalOpen, setIsAssignedUsersModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [commentsLoading, setCommentsLoading] = useState(false);

    // Inline editing states
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState('');
    const [isEditingDescription, setIsEditingDescription] = useState(false);
    const [editedDescription, setEditedDescription] = useState('');

    useEffect(() => {
        if (task && open && boardId && cardId) {
            fetchComments();
            fetchAssignedMembers();
        }
    }, [task, open, boardId, cardId]);

    useEffect(() => {
        if (task) {
            setEditedTitle(task.title);
            setEditedDescription(task.description || '');
        }
    }, [task]);

    const fetchComments = async () => {
        if (!task || !boardId || !cardId) return;
        setCommentsLoading(true);
        try {
            const data = await taskService.getComments(boardId, cardId, task.id);
            setComments(data);
        } catch (error) {
            console.error('Error fetching comments:', error);
        } finally {
            setCommentsLoading(false);
        }
    };

    const fetchAssignedMembers = async () => {
        if (!task || !boardId || !cardId) return;
        try {
            const members = await taskService.getAssignedMembers(boardId, cardId, task.id);
            setAssignedMembers(members);
        } catch (error) {
            console.error('Error fetching assigned members:', error);
        }
    };

    const handleAddComment = async () => {
        if (!comment.trim() || !task || !boardId || !cardId) return;

        setLoading(true);
        try {
            await taskService.addComment(boardId, cardId, task.id, { content: comment });
            message.success('Comment added');
            setComment('');
            await fetchComments();
        } catch (error: any) {
            console.error('Error adding comment:', error);
            message.error(error.response?.data?.message || 'Failed to add comment');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveTitle = async () => {
        if (!editedTitle.trim() || !task || !boardId || !cardId) {
            message.error('Title cannot be empty');
            return;
        }

        setLoading(true);
        try {
            await taskService.updateTask(boardId, cardId, task.id, { title: editedTitle });
            message.success('Title updated');
            setIsEditingTitle(false);
            // Update local task object
            if (task) {
                task.title = editedTitle;
            }
        } catch (error: any) {
            console.error('Error updating title:', error);
            message.error(error.response?.data?.message || 'Failed to update title');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelTitleEdit = () => {
        setEditedTitle(task?.title || '');
        setIsEditingTitle(false);
    };

    const handleSaveDescription = async () => {
        if (!task || !boardId || !cardId) return;

        setLoading(true);
        try {
            await taskService.updateTask(boardId, cardId, task.id, { description: editedDescription });
            message.success('Description updated');
            setIsEditingDescription(false);
            if (task) {
                task.description = editedDescription;
            }
        } catch (error: any) {
            console.error('Error updating description:', error);
            message.error(error.response?.data?.message || 'Failed to update description');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelDescriptionEdit = () => {
        setEditedDescription(task?.description || '');
        setIsEditingDescription(false);
    };

    const handleAssignMember = async (email: string) => {
        console.log('Assign member:', email);
    };

    const handleUnassignMember = async (memberId: string) => {
        if (!task || !boardId || !cardId) return;

        try {
            await taskService.unassignMember(boardId, cardId, task.id, memberId);
            message.success('Member unassigned');
            await fetchAssignedMembers();
        } catch (error: any) {
            console.error('Error unassigning member:', error);
            message.error(error.response?.data?.message || 'Failed to unassign member');
        }
    };

    const handleAddCardMember = (email: string) => {
        console.log('Add card member:', email);
        message.info('Card member management not yet implemented');
    };

    const handleRemoveCardMember = (memberId: string) => {
        console.log('Remove card member:', memberId);
        message.info('Card member management not yet implemented');
    };

    if (!task) return null;

    // Dummy card members for now (would come from card data)
    const dummyCardMembers: User[] = [
        { id: '1', name: 'John Doe', email: 'john@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John' },
        { id: '2', name: 'Jane Smith', email: 'jane@example.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane' },
    ];

    // Convert assigned member IDs to User objects (simplified)
    const assignedUsers: User[] = assignedMembers.map(id => ({
        id,
        name: `User ${id}`,
        email: `user-${id}@example.com`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${id}`
    }));

    return (
        <>
            <Modal
                open={open}
                onCancel={onClose}
                footer={null}
                width={1000}
                className="task-detail-modal"
                styles={{
                    body: { padding: 0, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }
                }}
            >
                {/* Custom Header */}
                <div className="p-6 border-b border-gray-700">
                    {/* Title with inline editing */}
                    {isEditingTitle ? (
                        <div className="flex items-center mb-2">
                            <Input
                                value={editedTitle}
                                onChange={(e) => setEditedTitle(e.target.value)}
                                onPressEnter={handleSaveTitle}
                                autoFocus
                                className="flex-1"
                            />
                            <Button
                                type="primary"
                                icon={<CheckOutlined />}
                                onClick={handleSaveTitle}
                                loading={loading}
                            />
                            <Button
                                icon={<CloseOutlined />}
                                onClick={handleCancelTitleEdit}
                            />
                        </div>
                    ) : (
                        <div
                            className="flex items-center mb-2 cursor-pointer !border !border-gray-100 hover:!border-gray-600 p-1 rounded"
                            onClick={() => setIsEditingTitle(true)}
                        >
                            <Title level={3} className="!mb-0 flex-1">{task.title}</Title>
                            <EditOutlined className="text-gray-400" />
                        </div>
                    )}

                    <Text className="text-gray-400 text-sm">
                        in card <span className="text-blue-400 font-medium">Card Name</span>
                    </Text>

                    {/* Card Members Section */}
                    <div className="mt-4 flex items-center gap-3">
                        <Text className="text-gray-400 text-sm">Card Members:</Text>
                        <Avatar.Group maxCount={3}>
                            {dummyCardMembers.map(member => (
                                <Avatar key={member.id} src={member.avatar} />
                            ))}
                        </Avatar.Group>
                        <Button
                            type="text"
                            size="small"
                            icon={<PlusOutlined />}
                            onClick={() => setIsCardMembersModalOpen(true)}
                            className="text-blue-400 hover:text-blue-300"
                        >
                            Manage
                        </Button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="p-6">
                    <div className="grid grid-cols-3 gap-6">
                        {/* Left Column - Main Details */}
                        <div className="col-span-2 space-y-6">
                            {/* Description with inline editing */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <Title level={5} className="!mb-0">Description</Title>
                                    {!isEditingDescription && (
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<EditOutlined />}
                                            onClick={() => setIsEditingDescription(true)}
                                        >
                                            Edit
                                        </Button>
                                    )}
                                </div>
                                {isEditingDescription ? (
                                    <div className="space-y-2">
                                        <TextArea
                                            value={editedDescription}
                                            onChange={(e) => setEditedDescription(e.target.value)}
                                            autoSize={{ minRows: 3, maxRows: 8 }}
                                            autoFocus
                                        />
                                        <div className="flex gap-2">
                                            <Button
                                                type="primary"
                                                onClick={handleSaveDescription}
                                                loading={loading}
                                            >
                                                Save
                                            </Button>
                                            <Button onClick={handleCancelDescriptionEdit}>
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <div
                                        className="cursor-pointer !border !border-gray-100 hover:!border-gray-600 p-3 rounded min-h-[60px]"
                                        onClick={() => setIsEditingDescription(true)}
                                    >
                                        <Paragraph className="text-gray-300 !mb-0">
                                            {task.description || 'Click to add description...'}
                                        </Paragraph>
                                    </div>
                                )}
                            </div>

                            {/* Comments Section */}
                            <div>
                                <Title level={5}>Comments</Title>
                                <div className="space-y-4">
                                    <div className="flex gap-2">
                                        <TextArea
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            placeholder="Write a comment..."
                                            autoSize={{ minRows: 2, maxRows: 4 }}
                                        />
                                        <Button
                                            type="primary"
                                            onClick={handleAddComment}
                                            loading={loading}
                                        >
                                            Comment
                                        </Button>
                                    </div>

                                    {commentsLoading ? (
                                        <div className="text-center py-4">
                                            <Spin />
                                        </div>
                                    ) : (
                                        <List
                                            dataSource={comments}
                                            locale={{ emptyText: 'No comments yet' }}
                                            renderItem={(comment) => (
                                                <List.Item className="!border-gray-700">
                                                    <List.Item.Meta
                                                        avatar={
                                                            <Avatar src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.userEmail}`} />
                                                        }
                                                        title={<Text className="text-gray-300">{comment.userEmail}</Text>}
                                                        description={
                                                            <Text className="text-gray-400">{comment.content}</Text>
                                                        }
                                                    />
                                                </List.Item>
                                            )}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Sidebar */}
                        <div className="space-y-4">
                            {/* Assigned To */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <Text className="text-gray-400 font-medium">Assigned To</Text>
                                    <Button
                                        type="text"
                                        size="small"
                                        icon={<PlusOutlined />}
                                        onClick={() => setIsAssignedUsersModalOpen(true)}
                                        className="text-blue-400"
                                    />
                                </div>
                                <div
                                    className="cursor-pointer"
                                    onClick={() => setIsAssignedUsersModalOpen(true)}
                                >
                                    {assignedUsers.length > 0 ? (
                                        <Avatar.Group maxCount={3}>
                                            {assignedUsers.map(user => (
                                                <Avatar key={user.id} src={user.avatar} />
                                            ))}
                                        </Avatar.Group>
                                    ) : (
                                        <Text className="text-gray-500 text-sm">No one assigned</Text>
                                    )}
                                </div>
                            </div>

                            <Divider className="!border-gray-700" />

                            {/* Status */}
                            <div>
                                <Text className="text-gray-400 font-medium block mb-2">Status</Text>
                                <Text className="text-gray-300 capitalize">{task.status.replace('-', ' ')}</Text>
                            </div>

                            <Divider className="!border-gray-700" />

                            {/* Created */}
                            <div>
                                <Text className="text-gray-400 font-medium block mb-2">Created</Text>
                                <Text className="text-gray-300 text-sm">
                                    {new Date(task.createdAt).toLocaleDateString()}
                                </Text>
                            </div>

                            {/* GitHub Integration (UI Only) */}
                            <div>
                                <Title level={5}>GitHub Integration</Title>
                                <Card className="bg-gray-800 border-gray-700">
                                    <Space direction="vertical" className="w-full" size="middle">
                                        <Button icon={<BranchesOutlined />} block className="text-left">
                                            View Branches
                                        </Button>
                                        <Button icon={<PullRequestOutlined />} block className="text-left">
                                            View Pull Requests
                                        </Button>
                                        <Button icon={<IssuesCloseOutlined />} block className="text-left">
                                            View Issues
                                        </Button>
                                        <Button icon={<CodeOutlined />} block className="text-left">
                                            View Commits
                                        </Button>
                                    </Space>
                                </Card>
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>

            <CardMembersModal
                open={isCardMembersModalOpen}
                onClose={() => setIsCardMembersModalOpen(false)}
                members={dummyCardMembers}
                onAddMember={handleAddCardMember}
                onRemoveMember={handleRemoveCardMember}
            />

            <AssignedMembersModal
                open={isAssignedUsersModalOpen}
                onClose={() => setIsAssignedUsersModalOpen(false)}
                assignedMembers={assignedUsers}
                onAssignMember={handleAssignMember}
                onUnassignMember={handleUnassignMember}
                boardId={boardId}
                cardId={cardId}
                taskId={task.id}
                onRefresh={fetchAssignedMembers}
            />
        </>
    );
};

export default TaskDetail;