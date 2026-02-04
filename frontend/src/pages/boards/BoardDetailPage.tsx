import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { message, Spin } from 'antd'
import BoardSidebar from '../../components/boards/BoardSidebar'
import BoardDetail from '../../components/boards/BoardDetail'
import { boardService } from '../../services/boardService'
import { authService } from '../../services/authService'
import type { Board } from '../../types/board.types'

export const BoardDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const [board, setBoard] = useState<Board | null>(null);
    const [loading, setLoading] = useState(false);

    // Get current user to check ownership
    const currentUser = authService.getCurrentUser();

    useEffect(() => {
        if (id) {
            fetchBoardDetail(id);
        }
    }, [id]);

    const fetchBoardDetail = async (boardId: string) => {
        setLoading(true);
        try {
            const data = await boardService.getBoardById(boardId);
            setBoard(data);
        } catch (error) {
            console.error(error);
            message.error('Failed to load board details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className='flex justify-center items-center h-screen w-full bg-dark-bg'>
                <Spin size='large' />
            </div>
        );
    }

    if (!board) {
        return (
            <div className='flex justify-center items-center h-screen w-full bg-dark-bg text-white'>
                <p>Board not found</p>
            </div>
        );
    }

    const isOwner = currentUser?.id === board.userId;

    return (
        <div className='flex w-full h-full'>
            <BoardSidebar members={board.members || []} boardId={board.id} isOwner={isOwner} />
            <BoardDetail board={board} onMemberAdded={() => fetchBoardDetail(id || '')} />
        </div>
    )
}
