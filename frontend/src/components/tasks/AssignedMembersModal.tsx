import React, { useState, useEffect } from 'react';
import { Modal, Form, AutoComplete, Button, List, Avatar, Typography, message, Spin } from 'antd';
import { taskService } from '../../services/taskService';
import { boardService } from '../../services/boardService';
import type { Board } from '../../types/board.types';
import { UserOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface User {
    id: string;
    email: string;
    avatar: string;
}

interface AssignedMembersModalProps {
    open: boolean;
    onClose: () => void;
    assignedMembers: User[];
    boardId?: string;
    cardId?: string;
    taskId?: string;
    onRefresh?: () => void;
}

const AssignedMembersModal: React.FC<AssignedMembersModalProps> = ({
    open,
    onClose,
    assignedMembers,
    boardId,
    cardId,
    taskId,
    onRefresh
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [boardMembersLoading, setBoardMembersLoading] = useState(false);
    const [boardMembers, setBoardMembers] = useState<string[]>([]);
    const [options, setOptions] = useState<{ value: string; label: string }[]>([]);

    // Load board members when modal opens
    useEffect(() => {
        if (open && boardId) {
            fetchBoardMembers();
        }
    }, [open, boardId]);

    const fetchBoardMembers = async () => {
        if (!boardId) return;

        setBoardMembersLoading(true);
        try {
            const board: Board = await boardService.getBoardById(boardId);
            const members = board.members || [];
            // Extract member IDs from Member objects
            const memberIds = members.map(member => member.id);
            setBoardMembers(memberIds);

            // Filter out already assigned members
            const assignedMemberIds = assignedMembers.map(m => m.id);
            const availableMembers = members.filter(member => !assignedMemberIds.includes(member.id));

            // Display member emails in dropdown (only unassigned members)
            setOptions(availableMembers.map(member => ({
                value: member.id,
                label: member.email
            })));
        } catch (error) {
            console.error('Error fetching board members:', error);
            message.error('Failed to load board members');
        } finally {
            setBoardMembersLoading(false);
        }
    };

    const handleClose = () => {
        form.resetFields();
        onClose();
    };

    const handleSearch = async (searchText: string) => {
        if (!boardId) return;

        try {
            const board: Board = await boardService.getBoardById(boardId);
            const members = board.members || [];

            // Filter out already assigned members
            const assignedMemberIds = assignedMembers.map(m => m.id);
            const availableMembers = members.filter(member => !assignedMemberIds.includes(member.id));

            if (!searchText) {
                setOptions(availableMembers.map(member => ({
                    value: member.id,
                    label: member.email
                })));
            } else {
                const filtered = availableMembers.filter(member =>
                    member.email.toLowerCase().includes(searchText.toLowerCase()) ||
                    member.id.toLowerCase().includes(searchText.toLowerCase())
                );
                setOptions(filtered.map(member => ({
                    value: member.id,
                    label: member.email
                })));
            }
        } catch (error) {
            console.error('Error searching members:', error);
        }
    };

    const handleAssignMember = async (values: { memberId: string }) => {
        if (!boardId || !cardId || !taskId) {
            message.error('Missing required parameters');
            return;
        }

        if (!values.memberId) {
            message.error('Please select a member');
            return;
        }

        setLoading(true);
        try {
            await taskService.assignMember(boardId, cardId, taskId, values.memberId);
            message.success('Member assigned successfully');
            form.resetFields();
            if (onRefresh) {
                onRefresh();
            }
        } catch (error: any) {
            console.error('Error assigning member:', error);
            message.error(error.response?.data?.message || 'Failed to assign member');
        } finally {
            setLoading(false);
        }
    };

    const handleUnassign = async (memberId: string) => {
        if (!boardId || !cardId || !taskId) {
            message.error('Missing required parameters');
            return;
        }

        try {
            await taskService.unassignMember(boardId, cardId, taskId, memberId);
            message.success('Member unassigned successfully');
            if (onRefresh) {
                onRefresh();
            }
        } catch (error: any) {
            console.error('Error unassigning member:', error);
            message.error(error.response?.data?.message || 'Failed to unassign member');
        }
    };

    return (
        <Modal
            title="Assigned Members"
            open={open}
            onCancel={handleClose}
            footer={null}
            width={500}
        >
            <div className="space-y-4 !w-full">
                {/* Add Member Form */}
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleAssignMember}
                    className="!w-full"
                >
                    <Form.Item
                        name="memberId"
                        label="Select Member"
                        className="!w-full flex flex-col"
                        rules={[
                            { required: true, message: 'Please select a member' }
                        ]}
                    >
                        <AutoComplete
                            options={options}
                            onSearch={handleSearch}
                            placeholder="Select board member (email or ID)"
                            disabled={boardMembersLoading}
                            notFoundContent={boardMembersLoading ? <Spin size="small" /> : 'No board members found'}
                            className="!w-full"
                        />
                    </Form.Item>
                    <Form.Item className="!mb-0">
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            Assign
                        </Button>
                    </Form.Item>
                </Form>

                {boardMembersLoading && (
                    <div className="text-center py-2">
                        <Spin size="small" />
                        <Text type="secondary" className="ml-2">Loading board members...</Text>
                    </div>
                )}

                {!boardMembersLoading && boardMembers.length === 0 && (
                    <Text type="warning" className="block">
                        No board members available. Please add members to the board first.
                    </Text>
                )}

                {!boardMembersLoading && boardMembers.length > 0 && (
                    <Text type="secondary" className="text-xs block">
                        Available board members: {boardMembers.length}
                    </Text>
                )}

                {/* Assigned Members List */}
                <div className="mt-4">
                    <Text strong className="block mb-2">Currently Assigned:</Text>
                    {assignedMembers.length === 0 ? (
                        <Text type="secondary">No members assigned yet</Text>
                    ) : (
                        <List
                            dataSource={assignedMembers}
                            renderItem={(user) => (
                                <List.Item
                                    actions={[
                                        <Button
                                            key="unassign"
                                            type="link"
                                            danger
                                            onClick={() => handleUnassign(user.id)}
                                        >
                                            Unassign
                                        </Button>
                                    ]}
                                >
                                    <List.Item.Meta
                                        className='!flex !flex-row !items-center'
                                        avatar={<Avatar src={<UserOutlined className='!border !border-gray-100 !rounded-full !p-1 text-xl' />} />}
                                        title={<Text>{user.email}</Text>}
                                        description={<Text className="!text-xs !w-full !text-ellipsis !overflow-hidden !text-gray-500">{user.id}</Text>}
                                    />
                                </List.Item>
                            )}
                        />
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default AssignedMembersModal;
