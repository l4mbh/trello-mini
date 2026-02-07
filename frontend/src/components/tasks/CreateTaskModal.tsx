import React from 'react';
import { Modal, Form, Input, Select, Button, message, DatePicker } from 'antd';
import type { CreateTaskPayload } from '../../types/task.types';
import { PlusOutlined, UploadOutlined } from '@ant-design/icons';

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
            console.log('Form values:', values);
            setLoading(true);

            const payload: CreateTaskPayload = {
                ...values,
                dueDate: values.dueDate ? values.dueDate.toISOString() : undefined
            };

            console.log('Payload:', payload);

            await onCreate(payload);
            message.success('Task created successfully');
            form.resetFields();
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

                <Form.Item
                    name="status"
                    label="Status"
                    rules={[{ required: true, message: 'Please select status' }]}
                    initialValue="new"
                >
                    <Input disabled value="New" />
                </Form.Item>

                <Form.Item
                    name="dueDate"
                    label="Due Date"
                    rules={[{ required: true, message: 'Please select due date' }]}
                >
                    <DatePicker
                        placeholder="Select due date"
                        format="YYYY-MM-DD HH:mm:ss"
                        style={{ width: '100%' }}
                        showTime
                    />
                </Form.Item>

                <Form.Item
                    name="attachments"
                    label="Attachments"
                >
                    <Button icon={<PlusOutlined />}>Add attachments</Button>
                </Form.Item>

                <Form.Item className="mb-0 flex justify-end !gap-2 !mt-4">
                    <Button onClick={handleCancel} className='!mx-1'>
                        Cancel
                    </Button>
                    <Button type="primary" htmlType="submit" loading={loading} className='!mx-1'>
                        Create Task
                    </Button>
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default CreateTaskModal;
