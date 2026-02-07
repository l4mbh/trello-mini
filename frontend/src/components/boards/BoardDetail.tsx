import React, { useState } from 'react'
import type { Board } from '../../types/board.types'
import { Button, Modal, Form, Input, message, Card } from 'antd';
import { UserAddOutlined, PlusOutlined } from '@ant-design/icons';
import { boardService } from '../../services/boardService';
import CardList from '../cards/CardList';
import { CreateCardModal } from '../cards/CreateCardModal';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

interface BoardDetailProps {
    board: Board;
    onMemberAdded?: () => void;
}

const BoardDetail: React.FC<BoardDetailProps> = ({ board, onMemberAdded }) => {
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isCreateCardModalOpen, setIsCreateCardModalOpen] = useState(false);
    const [inviteLoading, setInviteLoading] = useState(false);
    const [refreshCards, setRefreshCards] = useState(0);
    const [form] = Form.useForm();

    const handleInvite = async (values: { email: string }) => {
        setInviteLoading(true);
        try {
            await boardService.inviteMember(board.id, values.email);
            message.success('Member invited successfully');
            setIsInviteModalOpen(false);
            form.resetFields();
            if (onMemberAdded) {
                onMemberAdded();
            }
        } catch (error: any) {
            console.error(error);
            const errorMsg = error.response?.data?.message || 'Failed to invite member';
            message.error(errorMsg);
        } finally {
            setInviteLoading(false);
        }
    };

    const handleCardSuccess = () => {
        setRefreshCards(prev => prev + 1);
    };

    return (
        <DndProvider backend={HTML5Backend}>
            <div className='flex-1 h-full overflow-y-auto bg-dark-bg p-4 text-white'>
                <div className='flex justify-between items-center mb-4 bg-gray-700 p-4 rounded shadow-sm'>
                    <div>
                        <h1 className="text-3xl font-bold !mb-0">{board.name}</h1>
                        <p className="text-gray-400 text-sm !mb-0">{board.description || ''}</p>
                    </div>
                    <div className="flex gap-2">
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateCardModalOpen(true)}>
                            Create Card
                        </Button>
                        <Button type="default" icon={<UserAddOutlined />} onClick={() => setIsInviteModalOpen(true)}>
                            Invite Member
                        </Button>
                    </div>
                </div>
                <div className='h-full overflow-hidden'>
                    <CardList boardId={board.id} refreshTrigger={refreshCards} />
                </div>

                {/* Create Card Modal */}
                <CreateCardModal
                    boardId={board.id}
                    open={isCreateCardModalOpen}
                    onClose={() => setIsCreateCardModalOpen(false)}
                    onSuccess={handleCardSuccess}
                />

                {/* Invite Modal */}
                <Modal
                    title="Invite Member to Board"
                    open={isInviteModalOpen}
                    onCancel={() => setIsInviteModalOpen(false)}
                    footer={null}
                >
                    <Form
                        form={form}
                        layout="vertical"
                        onFinish={handleInvite}
                    >
                        <Form.Item
                            name="email"
                            label="User Email"
                            rules={[
                                { required: true, message: 'Please enter user email' },
                                { type: 'email', message: 'Please enter a valid email' }
                            ]}
                        >
                            <Input placeholder="Enter user's email" />
                        </Form.Item>

                        <div className="flex justify-end gap-2">
                            <Button onClick={() => setIsInviteModalOpen(false)}>Cancel</Button>
                            <Button type="primary" htmlType="submit" loading={inviteLoading}>
                                Invite
                            </Button>
                        </div>
                    </Form>
                </Modal>
            </div>
        </DndProvider>
    )
}

export default BoardDetail