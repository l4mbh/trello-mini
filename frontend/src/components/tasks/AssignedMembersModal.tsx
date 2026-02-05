import React, { useState } from 'react';
import { Modal, Form, Input, Button, List, Avatar, Typography, message } from 'antd';
import { taskService } from '../../services/taskService';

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
    onAssignMember: (email: string) => void;
    onUnassignMember: (memberId: string) => void;
    boardId?: string;
    cardId?: string;
    taskId?: string;
    onRefresh?: () => void;
}

const AssignedMembersModal: React.FC<AssignedMembersModalProps> = ({
    open,
    onClose,
    assignedMembers,
    onAssignMember,
    onUnassignMember,
    boardId,
    cardId,
    taskId,
    onRefresh
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleClose = () => {
        form.resetFields();
        onClose();
    };

    const handleAssignMember = async (values: { email: string }) => {
        if (!boardId || !cardId || !taskId) {
            message.error('Missing required parameters');
            return;
        }

        setLoading(true);
        try {
            // For now, we'll use email as memberId (in real app, would lookup user by email first)
            await taskService.assignMember(boardId, cardId, taskId, values.email);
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
            <div className="space-y-4">
                {/* Add Member Form */}
                <Form
                    form={form}
                    layout="inline"
                    onFinish={handleAssignMember}
                    className="w-full"
                >
                    <Form.Item
                        name="email"
                        className="flex-1"
                        rules={[
                            { required: true, message: 'Please enter email' },
                            { type: 'email', message: 'Please enter valid email' }
                        ]}
                    >
                        <Input placeholder="Enter member email" />
                    </Form.Item>
                    <Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Assign
                        </Button>
                    </Form.Item>
                </Form>

                <Text type="secondary" className="text-xs block">
                    Note: Only card members can be assigned to tasks
                </Text>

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
                                        avatar={<Avatar src={user.avatar} />}
                                        title={<Text>{user.email}</Text>}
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
