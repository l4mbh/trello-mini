import React, { useState } from 'react';
import { List, Typography } from 'antd';
import type { Task } from '../../types/task.types';
import TaskDetail from './TaskDetail';

const { Text } = Typography;

interface TaskListProps {
    cardId: string;
    boardId?: string;
    tasks?: Task[];
    onTaskUpdate?: () => void;
}

const TaskList: React.FC<TaskListProps> = ({ cardId, boardId, tasks = [], onTaskUpdate }) => {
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

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedTask(null);
        onTaskUpdate?.();
    };

    if (tasks.length === 0) {
        return (
            <div className="text-gray-500 text-sm py-2">
                No tasks yet
            </div>
        );
    }

    return (
        <>
            <List
                size="small"
                dataSource={tasks}
                renderItem={(task) => (
                    <List.Item
                        onClick={() => handleTaskClick(task)}
                        className={`group cursor-pointer my-2 !border-l-4 ${statusColors[task.status]} !border-y !border-r hover:!shadow-lg hover:!text-blue-500`}
                    >
                        <Text className="!text-gray-300 group-hover:!text-blue-400">{task.title}</Text>
                    </List.Item>
                )}
                className="task-list"
            />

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