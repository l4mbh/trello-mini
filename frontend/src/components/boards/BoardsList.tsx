import { useEffect, useState } from 'react'
import { Card, Button, Modal, Input, Form, message, Skeleton } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { boardService } from '../../services/boardService'
import type { Board } from '../../types/board.types'
import { useNavigate } from 'react-router-dom'

const BoardsList = () => {
    const [boards, setBoards] = useState<Board[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [form] = Form.useForm();

    const navigate = useNavigate();

    useEffect(() => {
        fetchBoards();
    }, []);

    const fetchBoards = async () => {
        setFetching(true);
        try {
            const data = await boardService.getAllBoards();
            setBoards(data);
        } catch (error) {
            console.error(error);
            message.error('Failed to load boards');
        } finally {
            setFetching(false);
        }
    };

    const handleCreateBoard = async (values: { name: string, description: string }) => {
        setLoading(true);
        try {
            await boardService.createBoard(values.name, values.description);
            message.success('Board created successfully');
            setIsModalOpen(false);
            form.resetFields();
            fetchBoards();
        } catch (error) {
            console.error(error);
            message.error('Failed to create board');
        } finally {
            setLoading(false);
        }
    };

    const SkeletonCard = () => (
        <Card className='w-full !border-2 !border-gray-700 bg-dark-header'>
            <Skeleton active paragraph={{ rows: 2 }} />
        </Card>
    );

    return (
        <div>
            <div className="mb-4 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Your Workspaces</h2>
            </div>

            <div className='w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
                {fetching ? (
                    <>
                        <SkeletonCard />
                        <SkeletonCard />
                        <SkeletonCard />
                        <SkeletonCard />
                    </>
                ) : (
                    <>
                        {boards.map(board => (
                            <Card
                                key={board.id}
                                title={board.name}
                                className='w-full shadow-sm !border-2 !border-gray-700 hover:!shadow-lg hover:text-gray-500 hover:!border-blue-500 hover:!border-2 transition-shadow cursor-pointer bg-dark-header'
                                onClick={() => navigate(`/board/${board.id}`)}
                            >
                                <p className="truncate">{board.description || 'No description'}</p>
                            </Card>
                        ))}

                        <div
                            onClick={() => setIsModalOpen(true)}
                            className='h-auto min-h-[150px] border-2 border-gray-600 rounded-lg flex flex-col justify-center items-center cursor-pointer hover:border-gray-500 hover:text-gray-500 transition-colors bg-transparent text-gray-500'
                        >
                            <PlusOutlined className="text-2xl mb-2" />
                            <span className="font-medium">Create new board</span>
                        </div>
                    </>
                )}
            </div>


            <Modal
                title="Create New Board"
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleCreateBoard}
                >
                    <Form.Item
                        name="name"
                        label="Board Name"
                        rules={[{ required: true, message: 'Please enter board name' }]}
                    >
                        <Input placeholder="Enter board name" />
                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Description"
                    >
                        <Input.TextArea placeholder="Enter description (optional)" />
                    </Form.Item>

                    <div className="flex justify-end gap-2">
                        <Button onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="primary" htmlType="submit" loading={loading}>
                            Create
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    )
}

export default BoardsList