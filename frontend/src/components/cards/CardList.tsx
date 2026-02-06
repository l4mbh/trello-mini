import React, { useState, useEffect } from 'react';
import { Card, message, Skeleton, Button } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { cardService } from '../../services/cardService';
import { taskService } from '../../services/taskService';
import type { Card as CardType } from '../../types/card.types';
import type { Task } from '../../types/task.types';
import { UpdateCardModal } from './UpdateCardModal';
import { CreateCardModal } from './CreateCardModal';
import CreateTaskModal from '../tasks/CreateTaskModal';
import TaskList from '../tasks/TaskList';

interface CardListProps {
    boardId: string;
    refreshTrigger?: number;
}

interface CardWithTasks extends CardType {
    tasks: Task[];
    tasksLoading: boolean;
}

const CardList: React.FC<CardListProps> = ({ boardId, refreshTrigger = 0 }) => {
    const [cards, setCards] = useState<CardWithTasks[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
    const [selectedCardForTask, setSelectedCardForTask] = useState<CardType | null>(null);

    useEffect(() => {
        fetchCards();
    }, [boardId, refreshTrigger]);

    const fetchCards = async () => {
        setLoading(true);
        try {
            const data = await cardService.getCards(boardId);
            const cardsWithTasks: CardWithTasks[] = data.map(card => ({
                ...card,
                tasks: [],
                tasksLoading: true
            }));
            setCards(cardsWithTasks);

            // Fetch tasks for each card
            cardsWithTasks.forEach(async (card, index) => {
                try {
                    const tasks = await taskService.getTasks(boardId, card.id);
                    setCards(prev => {
                        const updated = [...prev];
                        updated[index] = { ...updated[index], tasks, tasksLoading: false };
                        return updated;
                    });
                } catch (error) {
                    console.error(`Error fetching tasks for card ${card.id}:`, error);
                    setCards(prev => {
                        const updated = [...prev];
                        updated[index] = { ...updated[index], tasks: [], tasksLoading: false };
                        return updated;
                    });
                }
            });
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
        setSelectedCardForTask(card);
        setIsCreateTaskModalOpen(true);
    };

    const handleCreateNewCard = () => {
        setIsCreateModalOpen(true);
    };

    const handleTaskCreated = async () => {
        // Refresh tasks for the specific card
        if (selectedCardForTask) {
            const cardIndex = cards.findIndex(c => c.id === selectedCardForTask.id);
            if (cardIndex !== -1) {
                try {
                    const tasks = await taskService.getTasks(boardId, selectedCardForTask.id);
                    setCards(prev => {
                        const updated = [...prev];
                        updated[cardIndex] = { ...updated[cardIndex], tasks, tasksLoading: false };
                        return updated;
                    });
                    message.success('Task created successfully');
                } catch (error) {
                    console.error('Error refreshing tasks:', error);
                    message.error('Failed to refresh tasks');
                }
            }
        }
    };

    const handleTaskUpdate = () => {
        fetchCards();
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
                    className='w-full shadow-sm !border-1 !border-gray-700 hover:!shadow-lg hover:text-gray-500 hover:!border-blue-500 hover:!border-1 transition-shadow cursor-pointer bg-dark-header'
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
                    {card.tasksLoading ? (
                        <Skeleton active paragraph={{ rows: 1 }} />
                    ) : (
                        <TaskList
                            cardId={card.id}
                            boardId={boardId}
                            tasks={card.tasks}
                            onTaskUpdate={handleTaskUpdate}
                        />
                    )}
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

            {selectedCardForTask && (
                <CreateTaskModal
                    open={isCreateTaskModalOpen}
                    onClose={() => {
                        setIsCreateTaskModalOpen(false);
                        setSelectedCardForTask(null);
                    }}
                    onTaskCreated={handleTaskCreated}
                    onCreate={async (payload) => {
                        await taskService.createTask(boardId, selectedCardForTask.id, payload);
                    }}
                />
            )}
        </>
    );
};

export default CardList;
