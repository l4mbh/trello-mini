import React, { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { List, Typography, Avatar, Tooltip } from 'antd';
import type { Task } from '../../types/task.types';
import type { Identifier, XYCoord } from 'dnd-core';
import { UserOutlined, ClockCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

export interface DragItem {
    index: number;
    id: string;
    type: string;
    cardId: string;
}

interface DraggableTaskItemProps {
    task: Task;
    index: number;
    cardId: string;
    moveTask: (dragIndex: number, hoverIndex: number, sourceCardId: string, targetCardId: string) => void;
    onDragEnd: () => void;
    onTaskClick: (task: Task) => void;
    statusColors: Record<string, string>;
}

export const DraggableTaskItem: React.FC<DraggableTaskItemProps> = ({
    task,
    index,
    cardId,
    moveTask,
    onDragEnd,
    onTaskClick,
    statusColors
}) => {
    const ref = useRef<HTMLDivElement>(null);

    const [{ handlerId }, drop] = useDrop<DragItem, void, { handlerId: Identifier | null }>({
        accept: 'TASK',
        collect(monitor) {
            return {
                handlerId: monitor.getHandlerId(),
            };
        },
        hover(item: DragItem, monitor) {
            if (!ref.current) {
                return;
            }
            const dragIndex = item.index;
            const hoverIndex = index;
            const sourceCardId = item.cardId;
            const targetCardId = cardId;

            // Don't replace items with themselves
            if (dragIndex === hoverIndex && sourceCardId === targetCardId) {
                return;
            }

            // Determine rectangle on screen
            const hoverBoundingRect = ref.current?.getBoundingClientRect();

            // Get vertical middle
            const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

            // Determine mouse position
            const clientOffset = monitor.getClientOffset();

            // Get pixels to the top
            const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

            // Dragging downwards
            if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY && sourceCardId === targetCardId) {
                return;
            }

            // Dragging upwards
            if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY && sourceCardId === targetCardId) {
                return;
            }

            // Update the state
            moveTask(dragIndex, hoverIndex, sourceCardId, targetCardId);

            item.index = hoverIndex;
            item.cardId = targetCardId;
        },
    });

    const [{ isDragging }, drag] = useDrag({
        type: 'TASK',
        item: () => {
            return { id: task.id, index, cardId, type: 'TASK' };
        },
        collect: (monitor) => ({
            isDragging: monitor.isDragging(),
        }),
        end: (item, monitor) => {
            onDragEnd();
        }
    });

    const opacity = isDragging ? 0 : 1;
    drag(drop(ref));

    return (
        <div ref={ref} style={{ ...style, opacity }} data-handler-id={handlerId}>
            <List.Item
                onClick={() => onTaskClick(task)}
                className={`group cursor-pointer my-2 p-1 !border-l-4 ${statusColors[task.status]} !border-y !border-r hover:!shadow-lg hover:!text-blue-500 bg-dark-card`}
            >
                <div className="w-full">
                    <div className="flex justify-between items-start mb-2">
                        <Text className="!text-gray-300 group-hover:!text-blue-400 font-bold block mb-1 uppercase !text-sm">
                            {task.title}
                        </Text>
                        {task.dueDate && (() => {
                            const dueDateObj = new Date(task.dueDate);
                            const today = new Date();
                            const diffTime = dueDateObj.getTime() - today.getTime();
                            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                            let color = 'text-white';
                            if (diffDays <= 2) {
                                color = 'text-red-500';
                            } else if (diffDays <= 4) {
                                color = 'text-yellow-500';
                            }

                            return (
                                <Tooltip title={dueDateObj.toLocaleDateString()}>
                                    <ClockCircleOutlined className={`${color} ml-2`} />
                                </Tooltip>
                            );
                        })()}
                    </div>

                    <div className="flex justify-between items-center mt-2">
                        {/* Assigned members */}
                        <div className="flex -space-x-1 overflow-hidden">
                            {task.assignedMembers && task.assignedMembers.length > 0 && (
                                <Tooltip title={`${task.assignedMembers.length} members`}>
                                    <div className="flex -space-x-1">
                                        {task.assignedMembers.slice(0, 3).map((memberId, i) => (
                                            <Avatar
                                                key={i}
                                                size="small"
                                                src={<UserOutlined />}
                                                className="border-1 border-gray-800"
                                            />
                                        ))}
                                    </div>
                                </Tooltip>
                            )}
                        </div>

                        {/* Owner Avatar (Small) */}
                        {/* <Tooltip title={`Owner: ${task.ownerEmail || 'Unknown'}`}>
                            <Avatar 
                                size={20} 
                                icon={<UserOutlined />} 
                                className="bg-gray-600"
                            />
                        </Tooltip> */}
                    </div>
                </div>
            </List.Item>
        </div>
    );
};

const style = {
    cursor: 'move',
};
