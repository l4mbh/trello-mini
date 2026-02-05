import React, { useState, useEffect } from 'react';
import { Card, message, Skeleton, Button } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { cardService } from '../../services/cardService';
import type { Card as CardType } from '../../types/card.types';
import { UpdateCardModal } from './UpdateCardModal';
import { CreateCardModal } from './CreateCardModal';

interface CardListProps {
    boardId: string;
    refreshTrigger?: number;
}

const CardList: React.FC<CardListProps> = ({ boardId, refreshTrigger = 0 }) => {
    const [cards, setCards] = useState<CardType[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        fetchCards();
    }, [boardId, refreshTrigger]);

    const fetchCards = async () => {
        setLoading(true);
        try {
            const data = await cardService.getCards(boardId);
            setCards(data);
        } catch (error) {
            console.error(error);
            message.error('Failed to load cards');
        } finally {
            setLoading(false);
        }
    };

    const handleCardClick = (card: CardType) => {
        setSelectedCard(card);
        setIsUpdateModalOpen(true);
    };

    const handleUpdateSuccess = () => {
        fetchCards();
    };

    const handleEditClick = (e: React.MouseEvent, card: CardType) => {
        e.stopPropagation();
        setSelectedCard(card);
        setIsUpdateModalOpen(true);
    };

    const handleAddNewTask = (e: React.MouseEvent, card: CardType) => {
        e.stopPropagation();
        message.info(`Add new task to card: ${card.name}`);
    };

    const handleCreateNewCard = () => {
        setIsCreateModalOpen(true);
    };

    if (loading) {
        return (
            <>
                <Card className='w-full !border-2 !border-gray-700 bg-dark-header'>
                    <Skeleton active paragraph={{ rows: 2 }} />
                </Card>
                <Card className='w-full !border-2 !border-gray-700 bg-dark-header'>
                    <Skeleton active paragraph={{ rows: 2 }} />
                </Card>
                <Card className='w-full !border-2 !border-gray-700 bg-dark-header'>
                    <Skeleton active paragraph={{ rows: 2 }} />
                </Card>
            </>
        );
    }

    return (
        <>
            {cards.map((card) => (
                <Card
                    key={card.id}
                    title={
                        <div>
                            <div className="text-base font-semibold">{card.name}</div>
                            <div title={card.description} className="text-xs text-gray-400 font-normal truncate mt-1">
                                {card.description || 'No description'}
                            </div>
                        </div>
                    }
                    extra={
                        <Button
                            type="text"
                            icon={<EditOutlined />}
                            onClick={(e) => handleEditClick(e, card)}
                            className="text-gray-400 hover:text-blue-500"
                            title='Edit card'
                        />
                    }
                    className='w-full shadow-sm !border-2 !border-gray-700 hover:!shadow-lg hover:text-gray-500 hover:!border-blue-500 hover:!border-2 transition-shadow cursor-pointer bg-dark-header'
                    actions={[
                        <Button
                            key="add-task"
                            type="text"
                            icon={<PlusOutlined />}
                            onClick={(e) => handleAddNewTask(e, card)}
                            className="text-gray-400 hover:text-blue-500"
                        >
                            Add New Task
                        </Button>
                    ]}
                >
                </Card>
            ))}

            <div
                onClick={handleCreateNewCard}
                className='h-auto min-h-[150px] border-2 border-gray-600 rounded-lg flex flex-col justify-center items-center cursor-pointer hover:border-gray-500 hover:text-gray-500 transition-colors bg-transparent text-gray-500'
            >
                <PlusOutlined className="text-2xl mb-2" />
                <span className="font-medium">Add new card</span>
            </div>

            <UpdateCardModal
                boardId={boardId}
                card={selectedCard}
                open={isUpdateModalOpen}
                onClose={() => setIsUpdateModalOpen(false)}
                onSuccess={handleUpdateSuccess}
            />

            <CreateCardModal
                boardId={boardId}
                open={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSuccess={handleUpdateSuccess}
            />
        </>
    );
};

export default CardList;
