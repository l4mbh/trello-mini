import React from 'react';
import { Modal, Form, Input, Select, Button, message } from 'antd';
import type { CreateTaskPayload } from '../../types/task.types';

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
    const [loading, setLoading] = React.useState(false);

    const handleSubmit = async (values: CreateTaskPayload) => {
        try {
            setLoading(true);
            await onCreate(values);
            message.success('Task created successfully');
            form.resetFields();
            onTaskCreated(values);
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
        onClose();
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
                initialValues={{ status: 'todo' }}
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

                <Form.Item
                    name="status"
                    label="Status"
                    rules={[{ required: true, message: 'Please select status' }]}
                >
                    <Select>
                        <Select.Option value="new" selected>New</Select.Option>
                        <Select.Option value="todo">To Do</Select.Option>
                        <Select.Option value="in-progress">In Progress</Select.Option>
                        <Select.Option value="done">Done</Select.Option>
                    </Select>
                </Form.Item>

                <Form.Item className="mb-0 flex justify-end gap-2">
                    <Button onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button type="primary" htmlType="submit" loading={loading}>
                        Create Task
                    </Button>
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default CreateTaskModal;
