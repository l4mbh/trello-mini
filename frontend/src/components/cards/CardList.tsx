import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Card, message, Skeleton, Button } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { useDrop } from 'react-dnd';
import { cardService } from '../../services/cardService';
import { taskService } from '../../services/taskService';
import type { Card as CardType } from '../../types/card.types';
import type { Task } from '../../types/task.types';
import { UpdateCardModal } from './UpdateCardModal';
import { CreateCardModal } from './CreateCardModal';
import CreateTaskModal from '../tasks/CreateTaskModal';
import TaskList from '../tasks/TaskList';
import type { DragItem } from '../tasks/DraggableTaskItem';

interface CardListProps {
    boardId: string;
    refreshTrigger?: number;
}

interface CardWithTasks extends CardType {
    tasks: Task[];
    tasksLoading: boolean;
}

// Wrapper component to handle dropping on a Card
const CardDropTarget: React.FC<{
    card: CardWithTasks;
    children: React.ReactNode;
    moveTask: (dragIndex: number, hoverIndex: number, sourceCardId: string, targetCardId: string) => void;
}> = ({ card, children, moveTask }) => {
    const [{ isOver }, drop] = useDrop<DragItem, void, { isOver: boolean }>({
        accept: 'TASK',
        collect: (monitor) => ({
            isOver: monitor.isOver(),
        }),
        hover: (item, monitor) => {
            if (monitor.isOver({ shallow: true })) {
                if (card.tasks.length === 0 && item.cardId !== card.id) {
                    moveTask(item.index, 0, item.cardId, card.id);
                    item.index = 0;
                    item.cardId = card.id;
                }
            }
        }
    });

    return (
        <div ref={drop} className={`h-full ${isOver ? 'bg-gray-800' : ''}`}>
            {children}
        </div>
    );
}

const CardList: React.FC<CardListProps> = ({ boardId, refreshTrigger = 0 }) => {
    const [cards, setCards] = useState<CardWithTasks[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
    const [selectedCardForTask, setSelectedCardForTask] = useState<CardType | null>(null);

    const cardsRef = useRef(cards);
    useEffect(() => { cardsRef.current = cards; }, [cards]);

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
                    // Sort by position
                    const sortedTasks = tasks.sort((a, b) => (a.position || 0) - (b.position || 0));
                    setCards(prev => {
                        const updated = [...prev];
                        updated[index] = { ...updated[index], tasks: sortedTasks, tasksLoading: false };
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
        if (selectedCardForTask) {
            const cardIndex = cards.findIndex(c => c.id === selectedCardForTask.id);
            if (cardIndex !== -1) {
                try {
                    const tasks = await taskService.getTasks(boardId, selectedCardForTask.id);
                    const sortedTasks = tasks.sort((a, b) => (a.position || 0) - (b.position || 0));
                    setCards(prev => {
                        const updated = [...prev];
                        updated[cardIndex] = { ...updated[cardIndex], tasks: sortedTasks, tasksLoading: false };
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

    const moveTask = useCallback((dragIndex: number, hoverIndex: number, sourceCardId: string, targetCardId: string) => {
        setCards(prevCards => {
            const newCards = [...prevCards];
            const sourceCardIndex = newCards.findIndex(c => c.id === sourceCardId);
            const targetCardIndex = newCards.findIndex(c => c.id === targetCardId);

            if (sourceCardIndex === -1 || targetCardIndex === -1) return prevCards;

            const sourceCard = newCards[sourceCardIndex];
            const targetCard = newCards[targetCardIndex];

            // If same card
            if (sourceCardId === targetCardId) {
                const updatedTasks = [...sourceCard.tasks];
                const [dragTask] = updatedTasks.splice(dragIndex, 1);
                updatedTasks.splice(hoverIndex, 0, dragTask);
                newCards[sourceCardIndex] = { ...sourceCard, tasks: updatedTasks };
            } else {
                // Different card
                const sourceTasks = [...sourceCard.tasks];
                const targetTasks = [...targetCard.tasks];
                const [dragTask] = sourceTasks.splice(dragIndex, 1);

                // Update task details locally
                const updatedTask = { ...dragTask, cardId: targetCardId };

                targetTasks.splice(hoverIndex, 0, updatedTask);

                newCards[sourceCardIndex] = { ...sourceCard, tasks: sourceTasks };
                newCards[targetCardIndex] = { ...targetCard, tasks: targetTasks };
            }
            return newCards;
        });
    }, []);

    const handleDragEnd = useCallback(async () => {
        const currentCards = cardsRef.current;
        const updates: any[] = [];

        currentCards.forEach(card => {
            card.tasks.forEach((task, index) => {
                // Calculate new position using index * 65536
                const position = (index + 1) * 65536;

                updates.push({
                    id: task.id,
                    position: position,
                    cardId: card.id,
                    status: task.status
                });
            });
        });

        if (updates.length > 0) {
            try {
                await taskService.reorderTasks(boardId, updates);
            } catch (err) {
                console.error("Failed to save order", err);
                message.error("Failed to save task order");
            }
        }
    }, [boardId]);

    if (loading) {
        return (
            <div className='flex gap-4 p-4'>
                <Card className='w-full !border-2 !border-gray-700 bg-dark-header'>
                    <Skeleton active paragraph={{ rows: 2 }} />
                </Card>
                <Card className='w-full !border-2 !border-gray-700 bg-dark-header'>
                    <Skeleton active paragraph={{ rows: 2 }} />
                </Card>
            </div>
        );
    }

    return (
        <div className="flex gap-4 overflow-x-auto pb-4 h-full items-start">
            {cards.map((card) => (
                <div key={card.id} className="min-w-[300px] max-w-[300px]">
                    <Card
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
                        className='w-full shadow-sm !border-1 !border-gray-700 hover:!shadow-lg hover:text-gray-500 hover:!border-blue-500 hover:!border-1 transition-shadow cursor-pointer bg-dark-header flex flex-col max-h-full'
                        bodyStyle={{ padding: '0px 10px', flex: 1, overflowY: 'auto', minHeight: '50px' }}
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
                        <CardDropTarget card={card} moveTask={moveTask}>
                            {card.tasksLoading ? (
                                <div className="p-4"><Skeleton active paragraph={{ rows: 1 }} /></div>
                            ) : (
                                <TaskList
                                    cardId={card.id}
                                    boardId={boardId}
                                    tasks={card.tasks}
                                    onTaskUpdate={handleTaskUpdate}
                                    moveTask={moveTask}
                                    onDragEnd={handleDragEnd}
                                />
                            )}
                        </CardDropTarget>
                    </Card>
                </div>
            ))}

            <div
                onClick={handleCreateNewCard}
                className='h-auto min-h-[50px] min-w-[300px] border-2 border-gray-600 rounded-lg flex flex-col justify-center items-center cursor-pointer hover:border-gray-500 hover:text-gray-500 transition-colors bg-transparent text-gray-500 p-4'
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
        </div>
    );
};

export default CardList;
