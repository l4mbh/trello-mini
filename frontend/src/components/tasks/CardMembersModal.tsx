import React from 'react';
import { Modal, Avatar, Button, Input, List, Typography, Form, Divider } from 'antd';
import { UserOutlined, MailOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface Member {
    id: string;
    name: string;
    email: string;
    avatar: string;
}

interface CardMembersModalProps {
    open: boolean;
    onClose: () => void;
    members: Member[];
    onAddMember: (email: string) => void;
    onRemoveMember: (memberId: string, memberEmail: string) => void;
}

const CardMembersModal: React.FC<CardMembersModalProps> = ({
    open,
    onClose,
    members,
    onAddMember,
    onRemoveMember
}) => {
    const [form] = Form.useForm();

    const handleAddMember = (values: { email: string }) => {
        onAddMember(values.email);
        form.resetFields();
    };

    const handleClose = () => {
        form.resetFields();
        onClose();
    };

    return (
        <Modal
            title={
                <div className="flex items-center gap-2">
                    <UserOutlined />
                    <span>Card Members</span>
                </div>
            }
            open={open}
            onCancel={handleClose}
            footer={null}
            width={600}
        >
            {/* Add Member Form */}
            <Form
                form={form}
                layout="inline"
                onFinish={handleAddMember}
                className="mb-4"
            >
                <Form.Item
                    name="email"
                    rules={[
                        { required: true, message: 'Please enter email' },
                        { type: 'email', message: 'Please enter a valid email' }
                    ]}
                    className="flex-1"
                >
                    <Input
                        placeholder="Enter member's email address"
                        prefix={<MailOutlined className="text-gray-400" />}
                    />
                </Form.Item>
                <Form.Item>
                    <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
                        Add
                    </Button>
                </Form.Item>
            </Form>

            <Divider className="!my-4" />

            {/* Members List */}
            <List
                dataSource={members}
                renderItem={(member) => (
                    <List.Item
                        actions={[
                            <Button
                                key="remove"
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={() => onRemoveMember(member.id, member.email)}
                            >
                                Remove
                            </Button>
                        ]}
                    >
                        <List.Item.Meta
                            avatar={<Avatar src={member.avatar} size={40} />}
                            title={<Text className="text-gray-200">{member.email}</Text>}
                        />
                    </List.Item>
                )}
            />
        </Modal>
    );
};

export default CardMembersModal;
