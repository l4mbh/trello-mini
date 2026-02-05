import React, { useState } from 'react';
import { List, Typography } from 'antd';
import type { Task } from '../../types/task.types';
import TaskDetail from './TaskDetail';

const { Text } = Typography;

interface TaskListProps {
    cardId: string;
    boardId?: string;
    tasks?: Task[];
}

const TaskList: React.FC<TaskListProps> = ({ cardId, boardId, tasks = [] }) => {
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleTaskClick = (task: Task) => {
        setSelectedTask(task);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedTask(null);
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
                        className="cursor-pointer my-2 !border-2 !border-gray-200 hover:shadow-lg hover:text-gray-500 hover:!border-blue-500 hover:!border-2 transition-shadow px-2 rounded transition-colors"
                    >
                        <Text className="text-gray-300">{task.title}</Text>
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