import React, { useState } from 'react'
import { Avatar, List, Button, Modal, message } from 'antd'
import { TeamOutlined, UserOutlined, CloseCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import type { Member } from '../../types/board.types'
import { boardService } from '../../services/boardService'
import { useNavigate } from 'react-router-dom'

interface BoardSidebarProps {
    members: Member[];
    boardId?: string;
    isOwner?: boolean;
}

const BoardSidebar: React.FC<BoardSidebarProps> = ({ members, boardId, isOwner }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const showDeleteConfirm = () => {
        Modal.confirm({
            title: 'Are you sure you want to close this board?',
            icon: <ExclamationCircleOutlined style={{ color: 'red' }} />,
            content: "You can't find and reopen closed boards if close the board.",
            okText: 'Yes, Close it',
            okType: 'danger',
            cancelText: 'No',
            onOk() {
                return handleCloseBoard();
            },
        });
    };

    const handleCloseBoard = async () => {
        if (!boardId) return;
        setLoading(true);
        try {
            await boardService.deleteBoard(boardId);
            message.success('Board closed successfully');
            navigate('/dashboard');
        } catch (error) {
            console.error(error);
            message.error('Failed to close board');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-64 h-full bg-dark-sidebar border-r border-gray-700 p-4 flex flex-col">
            <div className='bg-gray-700 p-2 flex items-center gap-2 justify-center rounded-t'>
                <TeamOutlined className="text-2xl !text-white" />
                <h3 className="text-white font-bold text-lg !mb-0">Members</h3>
            </div>

            <div className="flex-1 overflow-y-auto mt-2">
                <List
                    itemLayout="horizontal"
                    dataSource={members}
                    renderItem={(member) => (
                        <div className="flex items-center gap-3 hover:bg-gray-700 rounded p-2 transition-colors cursor-pointer mb-2">
                            <Avatar icon={<UserOutlined />} className="bg-blue-500 shrink-0" />
                            <span className="text-gray-300 text-sm truncate">{member.email}</span>
                        </div>
                    )}
                />
            </div>

            {isOwner && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                    <Button
                        danger
                        block
                        icon={<CloseCircleOutlined />}
                        onClick={showDeleteConfirm}
                        loading={loading}
                    >
                        Close Board
                    </Button>
                </div>
            )}
        </div>
    )
}

export default BoardSidebar