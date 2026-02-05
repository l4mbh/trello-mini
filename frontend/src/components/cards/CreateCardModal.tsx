import { useState } from 'react';
import { Modal, Form, Input, Button, message } from 'antd';
import { cardService } from '../../services/cardService';
import type { CreateCardPayload } from '../../types/card.types';

interface CreateCardModalProps {
    boardId: string;
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const CreateCardModal = ({ boardId, open, onClose, onSuccess }: CreateCardModalProps) => {
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    const handleSubmit = async (values: CreateCardPayload) => {
        setLoading(true);
        try {
            await cardService.createCard(boardId, values);
            message.success('Card created successfully');
            form.resetFields();
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            message.error('Failed to create card');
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
            title="Create New Card"
            open={open}
            onCancel={handleCancel}
            footer={null}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
            >
                <Form.Item
                    name="name"
                    label="Card Name"
                    rules={[{ required: true, message: 'Please enter card name' }]}
                >
                    <Input placeholder="Enter card name" />
                </Form.Item>

                <Form.Item
                    name="description"
                    label="Description"
                >
                    <Input.TextArea placeholder="Enter description (optional)" rows={4} />
                </Form.Item>

                <div className="flex justify-end gap-2">
                    <Button onClick={handleCancel}>Cancel</Button>
                    <Button type="primary" htmlType="submit" loading={loading}>
                        Create
                    </Button>
                </div>
            </Form>
        </Modal>
    );
};
