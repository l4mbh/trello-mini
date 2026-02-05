import { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, message, Popconfirm } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { cardService } from '../../services/cardService';
import type { Card, UpdateCardPayload } from '../../types/card.types';

interface UpdateCardModalProps {
    boardId: string;
    card: Card | null;
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export const UpdateCardModal = ({ boardId, card, open, onClose, onSuccess }: UpdateCardModalProps) => {
    const [loading, setLoading] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        if (card) {
            form.setFieldsValue({
                name: card.name,
                description: card.description
            });
        }
    }, [card, form]);

    const handleSubmit = async (values: UpdateCardPayload) => {
        if (!card) return;

        setLoading(true);
        try {
            await cardService.updateCard(boardId, card.id, values);
            message.success('Card updated successfully');
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            message.error('Failed to update card');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!card) return;

        setDeleting(true);
        try {
            await cardService.deleteCard(boardId, card.id);
            message.success('Card deleted successfully');
            onSuccess();
            onClose();
        } catch (error) {
            console.error(error);
            message.error('Failed to delete card');
        } finally {
            setDeleting(false);
        }
    };

    const handleCancel = () => {
        form.resetFields();
        onClose();
    };

    return (
        <Modal
            title="Edit Card"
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

                <div className="flex justify-between items-center">
                    <Popconfirm
                        title="Delete Card"
                        description="Are you sure you want to delete this card?"
                        onConfirm={handleDelete}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button danger icon={<DeleteOutlined />} loading={deleting}>
                            Delete
                        </Button>
                    </Popconfirm>

                    <div className="flex gap-2">
                        <Button onClick={handleCancel}>Cancel</Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Update
                        </Button>
                    </div>
                </div>
            </Form>
        </Modal>
    );
};
