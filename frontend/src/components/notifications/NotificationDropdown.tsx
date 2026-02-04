import { useState, useEffect } from 'react';
import { Badge, Dropdown, Button, message, Space, Typography } from 'antd';
import { BellOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import type { Notification } from '../../types/notification.types';
import { notificationService } from '../../services/notificationService';
import { invitationService } from '../../services/invitationService';

const { Text } = Typography;

const NotificationDropdown: React.FC = () => {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const [notifs, count] = await Promise.all([
                notificationService.getNotifications({ limit: 20 }),
                notificationService.getUnreadCount()
            ]);
            setNotifications(notifs);
            setUnreadCount(count);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        notificationService.setupSocketListeners();

        const unsubscribe = notificationService.subscribe((newNotification) => {
            setNotifications(prev => [newNotification, ...prev]);
            setUnreadCount(prev => prev + 1);
            message.info(newNotification.title);
        });

        return () => {
            unsubscribe();
            notificationService.cleanupSocketListeners();
        };
    }, []);

    const handleAction = async (notification: Notification, action: 'accepted' | 'declined') => {
        try {
            const inviteId = notification.data?.inviteId;
            const boardId = notification.data?.boardId;

            if (!inviteId || !boardId) {
                message.error('Invalid invitation - please refresh');
                return;
            }

            await invitationService.acceptInvitation(boardId, inviteId, action, notification.id);

            setNotifications(prev => prev.map(n =>
                n.id === notification.id
                    ? { ...n, actionStatus: action, requiresAction: false }
                    : n
            ));
            setUnreadCount(prev => Math.max(0, prev - 1));
            message.success(action === 'accepted' ? 'Accepted!' : 'Declined');
        } catch (error: any) {
            message.error(error.response?.data?.message || 'Failed');
        }
    };

    const items = notifications.map(item => ({
        key: item.id,
        label: (
            <div style={{ maxWidth: 300 }}>
                <Text strong>{item.title}</Text>
                <br />
                <Text type="secondary" style={{ fontSize: 12 }}>{item.message}</Text>
                <br />
                {item.requiresAction && item.actionStatus === 'pending' && (
                    <Space style={{ marginTop: 8 }}>
                        <Button size="small" type="primary" icon={<CheckOutlined />} onClick={() => handleAction(item, 'accepted')}>
                            Accept
                        </Button>
                        <Button size="small" danger icon={<CloseOutlined />} onClick={() => handleAction(item, 'declined')}>
                            Decline
                        </Button>
                    </Space>
                )}

                {item.actionStatus === 'accepted' && <Text type="success" style={{ fontSize: 12 }}> ✓ Accepted</Text>}
                {item.actionStatus === 'declined' && <Text type="danger" style={{ fontSize: 12 }}> ✗ Declined</Text>}
            </div>
        )
    }));

    return (
        <Dropdown
            menu={{ items: items.length > 0 ? items : [{ key: 'empty', label: 'No notifications', disabled: true }] }}
            trigger={['click']}
            placement="bottomRight"
        >
            <Badge count={unreadCount} size="small">
                <Button type="text" shape="circle" icon={<BellOutlined className="!text-white text-lg" />} />
            </Badge>
        </Dropdown>
    );
};

export default NotificationDropdown;
