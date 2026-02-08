import React, { useState } from 'react';
import { Modal, Form, Input, Select, Button, message, DatePicker, List, Space } from 'antd';
import type { CreateTaskPayload, GithubAttachment } from '../../types/task.types';
import {
    PlusOutlined,
    UploadOutlined,
    GithubOutlined,
    CloseOutlined,
    BranchesOutlined,
    PullRequestOutlined,
    IssuesCloseOutlined,
    CodeOutlined
} from '@ant-design/icons';
import GithubAttachmentModal from './GithubAttachmentModal';

const { TextArea } = Input;

interface CreateTaskModalProps {
    open: boolean;
    onClose: () => void;
    onTaskCreated: (task: any) => void;
    onCreate: (payload: CreateTaskPayload) => Promise<void>;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
    open,
    onClose,
    onTaskCreated,
    onCreate
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [isGithubModalOpen, setIsGithubModalOpen] = useState(false);
    const [githubAttachments, setGithubAttachments] = useState<GithubAttachment[]>([]);

    const handleSubmit = async (values: any) => {
        try {
            setLoading(true);

            const payload: CreateTaskPayload = {
                ...values,
                dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
                githubAttachments: githubAttachments
            };

            await onCreate(payload);
            message.success('Task created successfully');
            form.resetFields();
            setGithubAttachments([]);
            onTaskCreated(payload);
            onClose();
        } catch (error: any) {
            console.error('Error creating task:', error);
            message.error(error.response?.data?.message || 'Failed to create task');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        form.resetFields();
        setGithubAttachments([]);
        onClose();
    };

    const handleAttachGithub = (attachment: GithubAttachment) => {
        setGithubAttachments(prev => [...prev, attachment]);
        message.success('GitHub item attached');
    };

    const handleRemoveGithubAttachment = (index: number) => {
        setGithubAttachments(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <Modal
            title="Create New Task"
            open={open}
            onCancel={handleCancel}
            footer={null}
            width={600}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{ status: 'new' }}
            >
                <Form.Item
                    name="title"
                    label="Task Title"
                    rules={[{ required: true, message: 'Please enter task title' }]}
                >
                    <Input placeholder="Enter task title" />
                </Form.Item>

                <Form.Item
                    name="description"
                    label="Description"
                >
                    <TextArea
                        placeholder="Enter task description (optional)"
                        autoSize={{ minRows: 3, maxRows: 6 }}
                    />
                </Form.Item>

                <div className="flex gap-4">
                    <Form.Item
                        name="status"
                        label="Status"
                        className="flex-1"
                        initialValue="new"
                    >
                        <Select disabled>
                            <Select.Option value="new">New</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="dueDate"
                        label="Due Date"
                        className="flex-1"
                        rules={[{ required: true, message: 'Please select due date' }]}
                    >
                        <DatePicker
                            placeholder="Select due date"
                            format="YYYY-MM-DD HH:mm:ss"
                            className="w-full"
                            showTime
                        />
                    </Form.Item>
                </div>

                <Form.Item label="Attachments">
                    <Space direction="vertical" className="w-full">
                        <Space>
                            <Button icon={<GithubOutlined />} onClick={() => setIsGithubModalOpen(true)}>
                                Attach from GitHub
                            </Button>
                        </Space>

                        {githubAttachments.length > 0 && (
                            <List
                                size="small"
                                dataSource={githubAttachments}
                                renderItem={(item, index) => (
                                    <List.Item
                                        actions={[
                                            <Button
                                                type="text"
                                                size="small"
                                                danger
                                                icon={<CloseOutlined />}
                                                onClick={() => handleRemoveGithubAttachment(index)}
                                            />
                                        ]}
                                        className="!bg-zinc-800 !text-white !rounded mb-1 px-2 !border-1 !border-zinc-700"
                                    >
                                        <div className="flex items-center gap-2">
                                            {item.type === 'pr' ? <PullRequestOutlined /> :
                                                item.type === 'issue' ? <IssuesCloseOutlined /> :
                                                    item.type === 'commit' ? <CodeOutlined /> :
                                                        <BranchesOutlined />}
                                            <span title={item.repo_full_name} className="font-medium text-blue-500 !max-w-[200px] truncate">{item.repo_full_name}</span>
                                            <span title={item.title} className="text-gray-300 !max-w-[150px] !truncate"> - {item.title}</span>
                                            {item.number && <span title={item.number.toString()} className="!text-gray-500 !max-w-[100px] !truncate">#{item.number}</span>}
                                        </div>
                                    </List.Item>
                                )}
                            />
                        )}
                    </Space>
                </Form.Item>

                <Form.Item className="mb-0 flex justify-end gap-2 mt-4 text-right">
                    <Space>
                        <Button onClick={handleCancel}>
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Create Task
                        </Button>
                    </Space>
                </Form.Item>
            </Form>

            <GithubAttachmentModal
                open={isGithubModalOpen}
                onClose={() => setIsGithubModalOpen(false)}
                onAttach={handleAttachGithub}
            />
        </Modal>
    );
};

export default CreateTaskModal;
