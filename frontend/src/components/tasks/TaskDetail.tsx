import React, { useState, useEffect } from 'react';
import {
    Modal,
    Input,
    Button,
    Typography,
    message,
    Avatar,
    Tooltip,
    Skeleton,
    List,
    Divider,
    Card,
    Badge,
    Dropdown,
    Tag,
    type MenuProps
} from 'antd';
import {
    BranchesOutlined,
    PullRequestOutlined,
    IssuesCloseOutlined,
    CodeOutlined,
    PlusOutlined,
    EditOutlined,
    CheckOutlined,
    CloseOutlined,
    UserOutlined,
    DownOutlined,
    ClockCircleOutlined
} from '@ant-design/icons';
import type { Task, Comment, GithubAttachment } from '../../types/task.types';
import { taskService } from '../../services/taskService';
import { authService } from '../../services/authService';
import { userService } from '../../services/userService';
import AssignedMembersModal from './AssignedMembersModal';
import GithubAttachmentModal from './GithubAttachmentModal';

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
    const [assignedMembers, setAssignedMembers] = useState<User[]>([]);
    const [isAssignedUsersModalOpen, setIsAssignedUsersModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [currentTask, setCurrentTask] = useState<Task | null>(task);
    const [taskLoading, setTaskLoading] = useState(false);
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [githubLoading, setGithubLoading] = useState(false);

    // Inline editing states
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState('');
    const [isEditingDescription, setIsEditingDescription] = useState(false);
    const [editedDescription, setEditedDescription] = useState('');

    const [isGithubModalOpen, setIsGithubModalOpen] = useState(false);

    const handleAttachGithub = async (attachment: GithubAttachment) => {
        if (!currentTask || !boardId || !cardId) return;
        setLoading(true);
        try {
            await taskService.addGithubAttachment(boardId, cardId, currentTask.id, attachment);
            message.success('GitHub item attached');
            const updatedTask = await taskService.getTaskById(boardId, cardId, currentTask.id);
            setCurrentTask(updatedTask);
        } catch (error) {
            console.error('Failed to attach item', error);
            message.error('Failed to attach item');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveGithubAttachment = async (attachment: GithubAttachment) => {
        if (!currentTask || !boardId || !cardId) return;
        try {
            await taskService.removeGithubAttachment(boardId, cardId, currentTask.id, attachment);
            message.success('Attachment removed');
            const updatedTask = await taskService.getTaskById(boardId, cardId, currentTask.id);
            setCurrentTask(updatedTask);
        } catch (error) {
            message.error('Failed to remove attachment');
        }
    };

    const renderGithubAttachments = () => {
        const attachments = currentTask?.githubAttachments || [];
        if (attachments.length === 0) return <Text className="text-gray-500">No GitHub attachments</Text>;

        return (
            <List
                dataSource={attachments}
                renderItem={item => (
                    <div className="bg-zinc-800 rounded mb-2 !p-2 !border-2 !border-zinc-700">
                        <p className="!text-zinc-500 !text-xs capitalize !my-1 !mb-0">{item.type}</p>
                        <List.Item
                            actions={[
                                <Button type="text" danger icon={<CloseOutlined />} onClick={() => handleRemoveGithubAttachment(item)} />
                            ]}

                        >
                            <List.Item.Meta
                                className="!flex !items-center !justify-center"
                                avatar={
                                    <Avatar
                                        icon={
                                            item.type === 'pr' ? <PullRequestOutlined /> :
                                                item.type === 'issue' ? <IssuesCloseOutlined /> :
                                                    item.type === 'commit' ? <CodeOutlined /> :
                                                        <BranchesOutlined />
                                        }
                                        className="bg-gray-700 !flex !items-center !justify-center"
                                    />
                                }
                                title={<a href={item.url} target="_blank" rel="noopener noreferrer" className="!text-xs !min-w-[100px] !max-w-[100px] !truncate text-blue-400 hover:underline">{item.repo_full_name}</a>}
                                description={
                                    <span className="text-gray-300">
                                        <span className="font-xs">{item.title}</span>
                                        {item.number && <span className="text-gray-500 ml-2">#{item.number}</span>}
                                        {item.state && <Tag className="ml-2" color={item.state === 'open' ? 'green' : 'red'}>{item.state}</Tag>}
                                    </span>
                                }
                            />
                        </List.Item>
                    </div>
                )}
            />
        );
    };


    // Fetch fresh task data when modal opens to get ownerEmail
    useEffect(() => {
        const fetchTaskData = async () => {
            if (open && task && boardId && cardId) {
                setTaskLoading(true);
                try {
                    const freshTask = await taskService.getTaskById(boardId, cardId, task.id);
                    setCurrentTask(freshTask);
                } catch (error) {
                    console.error('Error fetching task:', error);
                    setCurrentTask(task);
                } finally {
                    setTaskLoading(false);
                }
            }
        };
        fetchTaskData();
    }, [open, task, boardId, cardId]);

    useEffect(() => {
        const fetchCurrentUser = async () => {
            const user = authService.getCurrentUser();
            if (user?.id) {
                try {
                    const userData = await userService.getUser(user.id);
                    setCurrentUser(userData);
                } catch (error) {
                    console.error('Error fetching current user:', error);
                }
            }
        };
        if (open) {
            fetchCurrentUser();
        }

        const handleMessage = (event: MessageEvent) => {
            if (event.origin === window.location.origin && event.data.type === 'GITHUB_CONNECTED') {
                if (event.data.data.success) {
                    message.success('GitHub connected successfully!');
                    // Update state immediately with returned data
                    setCurrentUser((prev: any) => ({
                        ...prev,
                        github_integration: event.data.data.githubUser
                    }));
                    fetchCurrentUser();
                } else {
                    message.error('Failed to connect GitHub.');
                }
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, [open]);

    useEffect(() => {
        if (currentTask && open && boardId && cardId) {
            fetchComments();
            fetchAssignedMembers();
        }
    }, [currentTask, open, boardId, cardId]);

    useEffect(() => {
        if (currentTask) {
            setEditedTitle(currentTask.title);
            setEditedDescription(currentTask.description || '');
        }
    }, [currentTask]);

    const fetchComments = async () => {
        if (!currentTask || !boardId || !cardId) return;
        setCommentsLoading(true);
        try {
            const fetchedComments = await taskService.getComments(boardId, cardId, currentTask.id);
            setComments(fetchedComments);
        } catch (error) {
            console.error('Error fetching comments:', error);
        } finally {
            setCommentsLoading(false);
        }
    };

    const fetchAssignedMembers = async () => {
        if (!currentTask || !boardId || !cardId) return;
        try {
            const members = await taskService.getAssignedMembers(boardId, cardId, currentTask.id);
            setAssignedMembers(members);
        } catch (error) {
            console.error('Error fetching assigned members:', error);
        }
    };

    const handleAddComment = async () => {
        if (!comment.trim() || !currentTask || !boardId || !cardId) return;

        setLoading(true);
        try {
            await taskService.addComment(boardId, cardId, currentTask.id, { content: comment });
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
        if (!currentTask || !boardId || !cardId || !editedTitle.trim()) {
            message.error('Title cannot be empty');
            return;
        }

        setLoading(true);
        try {
            await taskService.updateTask(boardId, cardId, currentTask.id, { title: editedTitle });
            message.success('Title updated');
            setIsEditingTitle(false);
            // Update local task object
            if (currentTask) {
                setCurrentTask(prev => prev ? { ...prev, title: editedTitle } : null);
            }
        } catch (error: any) {
            console.error('Error updating title:', error);
            message.error(error.response?.data?.message || 'Failed to update title');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelTitleEdit = () => {
        setEditedTitle(currentTask?.title || '');
        setIsEditingTitle(false);
    };

    const handleSaveDescription = async () => {
        if (!currentTask || !boardId || !cardId) return;

        setLoading(true);
        try {
            await taskService.updateTask(boardId, cardId, currentTask.id, { description: editedDescription });
            message.success('Description updated');
            setIsEditingDescription(false);
            if (currentTask) {
                setCurrentTask(prev => prev ? { ...prev, description: editedDescription } : null);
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

    const handleStatusChange = async (value: string) => {
        if (!currentTask || !boardId || !cardId) return;

        try {
            // Cast value to specific status type if needed, or pass as string if allowed
            await taskService.updateTask(boardId, cardId, currentTask.id, { status: value as 'new' | 'todo' | 'in-progress' | 'done' });

            // Update local state
            const updatedTask = { ...currentTask, status: value };
            setCurrentTask(updatedTask as Task);

            message.success('Status updated successfully');
        } catch (error) {
            console.error('Error updating status:', error);
            message.error('Failed to update status');
        }
    };

    const renderDueDate = (date?: string | Date) => {
        if (!date) return null;
        const dueDateObj = new Date(date);
        const today = new Date();
        const diffTime = dueDateObj.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let color = 'text-gray-400';
        if (diffDays <= 2) {
            color = 'text-red-500';
        } else if (diffDays <= 4) {
            color = 'text-yellow-500';
        } else {
            color = 'text-white';
        }

        return (
            <p className={color}> <ClockCircleOutlined /> {dueDateObj.toLocaleDateString()} <span className={`!text-gray-400 ${color} text-xs`}> - ( {diffDays} days left )</span></p>
        );
    };

    if (!currentTask) return null;

    const assignedUsers: User[] = assignedMembers.filter(user => user && user.id);

    // Permission check for status editing
    const currentUserId = localStorage.getItem('userId') || '';
    const isOwner = currentTask.ownerId === currentUserId;
    const isAssigned = assignedMembers.some(member => member.id === currentUserId);
    const canEditStatus = isOwner || isAssigned;

    console.log('Permission Check:', { currentUserId, ownerId: currentTask.ownerId, isOwner, isAssigned, canEditStatus, assignedMembers });

    const handleConnectGithub = async () => {
        setGithubLoading(true);
        try {
            const { githubService } = await import('../../services/githubService'); // Dynamic import to avoid circular dep if any, or just safety
            const { url } = await githubService.connect();
            if (url) {
                const width = 600;
                const height = 700;
                const left = window.screen.width / 2 - width / 2;
                const top = window.screen.height / 2 - height / 2;
                window.open(url, 'GithubAuth', `width=${width},height=${height},left=${left},top=${top}`);
            }
        } catch (error) {
            console.error('Failed to initiate GitHub connection', error);
            message.error('Failed to initiate GitHub connection');
        } finally {
            setGithubLoading(false);
        }
    };

    return (
        <>
            <Modal
                open={open}
                onCancel={onClose}
                footer={null}
                width={1000}
                className="task-detail-modal"
                styles={{
                    body: { padding: 0, maxHeight: 'calc(100vh - 200px)', overflowY: 'auto', scrollbarWidth: 'none', }
                }}
            >
                {taskLoading ? (
                    <div className="p-6">
                        <Skeleton active paragraph={{ rows: 8 }} />
                    </div>
                ) : (
                    <>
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
                                    className="flex items-center mb-2 cursor-pointer !border !border-transparent hover:!border-gray-600 p-1 rounded"
                                    onClick={() => setIsEditingTitle(true)}
                                >
                                    <Title level={3} className="!mb-0 flex-1">{currentTask.title}</Title>
                                    <EditOutlined className="text-gray-400" />
                                </div>
                            )}

                            <Text className="text-gray-400 text-sm">
                                in card <span className="text-blue-400 font-medium">Card Name</span>
                            </Text>
                            <br />
                            <Text className="!text-gray-400 !text-xs">
                                Created by <span className="text-blue-400 font-medium">{currentTask.ownerEmail} </span>
                                <span>on </span>
                                {(() => {
                                    if (!currentTask.createdAt) return 'Date unavailable';
                                    const date = new Date(currentTask.createdAt);
                                    return isNaN(date.getTime())
                                        ? 'Date unavailable'
                                        : date.toLocaleString('en-US', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        });
                                })()}
                            </Text>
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
                                                className="cursor-pointer !border !border-transparent hover:!border-gray-600 p-3 rounded min-h-[60px]"
                                                onClick={() => setIsEditingDescription(true)}
                                            >
                                                <Paragraph className="text-gray-300 !mb-0">
                                                    {currentTask.description || 'Click to add description...'}
                                                </Paragraph>
                                            </div>
                                        )}
                                    </div>

                                    <Divider className="!border-gray-700" />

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
                                                    <Skeleton active paragraph={{ rows: 2 }} />
                                                </div>
                                            ) : (
                                                <List
                                                    dataSource={comments}
                                                    locale={{ emptyText: 'No comments yet' }}
                                                    renderItem={(comment) => (
                                                        <List.Item className="!border-gray-700 !border !p-2 rounded-lg !mb-2">
                                                            <List.Item.Meta
                                                                avatar={<UserOutlined className='!border !border-gray-600 !rounded-full !p-1' />}
                                                                title={<Text className="!text-gray-100">{comment.userEmail}</Text>}
                                                                description={
                                                                    <Text className="!text-gray-400">{comment.content}</Text>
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
                                                <Avatar.Group maxCount={3} maxPopoverTrigger="hover">
                                                    {assignedUsers.map(user => (
                                                        <Tooltip title={user.name}>
                                                            <Avatar
                                                                key={user.id}
                                                                src={<UserOutlined className='!border !border-gray-100 !rounded-full !p-1' />}
                                                                alt={user.name}
                                                            />
                                                        </Tooltip>
                                                    ))}
                                                </Avatar.Group>
                                            ) : (
                                                <Text className="text-gray-500 text-sm">No one assigned</Text>
                                            )}
                                        </div>
                                    </div>

                                    <Divider className="!border-gray-700" />

                                    {/* Priority */}
                                    <div>
                                        <Text className="text-gray-400 font-medium block mb-2">Due Date</Text>
                                        <Text className="text-gray-100">{currentTask.dueDate ? renderDueDate(currentTask.dueDate) : 'No due date'}</Text>
                                    </div>

                                    <Divider className="!border-gray-700" />

                                    {/* Status */}
                                    <div>
                                        <Text className="text-gray-400 font-medium block mb-2">Status</Text>
                                        {(() => {
                                            const badgeProps: any = {
                                                'new': { color: 'purple', text: 'New' },
                                                'todo': { status: 'processing', text: 'To Do' },
                                                'in-progress': { status: 'warning', text: 'In Progress' },
                                                'done': { status: 'success', text: 'Done' }
                                            };
                                            const currentBadgeProps = badgeProps[currentTask.status] || { status: 'default', text: currentTask.status };

                                            const StatusBadge = () => <Badge {...currentBadgeProps} />;

                                            const menuItems: MenuProps['items'] = [
                                                {
                                                    key: 'new',
                                                    label: <Badge color="purple" text="New" />,
                                                    onClick: () => handleStatusChange('new')
                                                },
                                                {
                                                    key: 'todo',
                                                    label: <Badge status="processing" text="To Do" />,
                                                    onClick: () => handleStatusChange('todo')
                                                },
                                                {
                                                    key: 'in-progress',
                                                    label: <Badge status="warning" text="In Progress" />,
                                                    onClick: () => handleStatusChange('in-progress')
                                                },
                                                {
                                                    key: 'done',
                                                    label: <Badge status="success" text="Done" />,
                                                    onClick: () => handleStatusChange('done')
                                                }
                                            ];

                                            return canEditStatus ? (
                                                <Dropdown menu={{ items: menuItems }} trigger={['click']}>
                                                    <div className="cursor-pointer inline-flex items-center gap-2 hover:bg-gray-800 p-1 rounded transition-colors duration-200">
                                                        <StatusBadge />
                                                        <DownOutlined className="text-xs text-gray-500" />
                                                    </div>
                                                </Dropdown>
                                            ) : (
                                                <div className="flex items-center gap-2 p-1">
                                                    <StatusBadge />
                                                </div>
                                            );
                                        })()}
                                    </div>

                                    <Divider className="!border-gray-700" />

                                    {/* GitHub Integration */}
                                    <div>
                                        <Title level={5} className="flex items-center justify-between">
                                            GitHub Attachments
                                            {currentUser?.github_integration?.is_connected ? (
                                                <Button
                                                    type="text"
                                                    size="small"
                                                    icon={<PlusOutlined />}
                                                    className="text-blue-400 hover:text-blue-300"
                                                    onClick={() => setIsGithubModalOpen(true)}
                                                />
                                            ) : (
                                                <Button
                                                    type="link"
                                                    size="small"
                                                    onClick={handleConnectGithub}
                                                    loading={githubLoading}
                                                    className="p-0 h-auto"
                                                >
                                                    Connect GitHub
                                                </Button>
                                            )}
                                        </Title>

                                        {!currentUser?.github_integration?.is_connected && (
                                            <Card className="bg-gray-800 border-gray-700 text-center text-gray-400 py-4">
                                                <p className="mb-2">Connect to GitHub to attach branches, PRs, and issues.</p>
                                                <Button type="primary" onClick={handleConnectGithub} loading={githubLoading}>
                                                    Connect to GitHub
                                                </Button>
                                            </Card>
                                        )}
                                        {renderGithubAttachments()}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </Modal>

            <GithubAttachmentModal
                open={isGithubModalOpen}
                onClose={() => setIsGithubModalOpen(false)}
                onAttach={handleAttachGithub}
            />

            <AssignedMembersModal
                open={isAssignedUsersModalOpen}
                onClose={() => setIsAssignedUsersModalOpen(false)}
                assignedMembers={assignedUsers}
                boardId={boardId}
                cardId={cardId}
                taskId={currentTask.id}
                onRefresh={fetchAssignedMembers}
            />
        </>
    );
};

export default TaskDetail;