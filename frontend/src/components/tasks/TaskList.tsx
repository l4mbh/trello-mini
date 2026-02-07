import React, { useState } from 'react';
import { List, Typography, Tooltip } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import type { Task } from '../../types/task.types';
import TaskDetail from './TaskDetail';
import { DraggableTaskItem } from './DraggableTaskItem';

const { Text } = Typography;

interface TaskListProps {
    cardId: string;
    boardId?: string;
    tasks?: Task[];
    onTaskUpdate?: () => void;
    moveTask?: (dragIndex: number, hoverIndex: number, sourceCardId: string, targetCardId: string) => void;
    onDragEnd?: () => void;
}

const TaskList: React.FC<TaskListProps> = ({ cardId, boardId, tasks = [], onTaskUpdate, moveTask, onDragEnd }) => {
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const statusColors: Record<string, string> = {
        'new': '!border-purple-500',
        'todo': '!border-blue-500',
        'in-progress': '!border-yellow-500',
        'done': '!border-green-500'
    };

    const handleTaskClick = (task: Task) => {
        setSelectedTask(task);
        setIsModalOpen(true);
    };

    const renderDueDate = (date?: string | Date) => {
        if (!date) return null;
        const dueDateObj = new Date(date);
        const today = new Date();
        const diffTime = dueDateObj.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let color = '!text-gray-400';
        if (diffDays <= 2) {
            color = '!text-red-500';
        } else if (diffDays <= 4) {
            color = '!text-yellow-500';
        }

        return (
            <Tooltip title={dueDateObj.toLocaleDateString()}>
                <ClockCircleOutlined className={`${color} ml-2`} />
            </Tooltip>
        );
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedTask(null);
        onTaskUpdate?.();
    };

    return (
        <>
            <div className="task-list min-h-[10px]">
                {tasks.map((task, index) => (
                    moveTask && onDragEnd ? (
                        <DraggableTaskItem
                            key={task.id}
                            index={index}
                            task={task}
                            cardId={cardId}
                            moveTask={moveTask}
                            onDragEnd={onDragEnd}
                            onTaskClick={handleTaskClick}
                            statusColors={statusColors}
                        />
                    ) : (
                        <List.Item
                            key={task.id}
                            onClick={() => handleTaskClick(task)}
                            className={`group cursor-pointer my-2 !border-l-4 ${statusColors[task.status]} !border-y !border-r hover:!shadow-lg hover:!text-blue-500`}
                        >
                            <div className="flex justify-between w-full">
                                <Text className="!text-gray-300 group-hover:!text-blue-400">{task.title}</Text>
                                {renderDueDate(task.dueDate)}
                            </div>
                        </List.Item>
                    )
                ))}
                {tasks.length === 0 && (
                    <div className="text-gray-500 text-sm py-2 text-center italic">
                        No tasks
                    </div>
                )}
            </div>

            <TaskDetail
                task={selectedTask}
                open={isModalOpen}
                onClose={handleCloseModal}
                boardId={boardId}
                cardId={cardId}
            />
        </>
    );
};

export default TaskList;