import React from 'react';
import { Layout, Avatar, Dropdown, type MenuProps, Image, Button } from 'antd';
import { UserOutlined, LogoutOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import logo from '../../assets/skipli-logo.png';

const { Header } = Layout;

const MainHeader = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    const user = authService.getCurrentUser();

    const items: MenuProps['items'] = [
        {
            key: 'profile',
            label: user?.email,
            icon: <UserOutlined />,
        },
        {
            key: 'logout',
            label: <Button type='text' danger onClick={handleLogout}>Logout</Button>,
        },
    ];

    return (
        <Header className="flex items-center justify-between px-5 !bg-dark-header border-b border-zinc-700">
            <div className="flex items-center">
                <Image src={logo} alt="Skipli Logo" preview={false} width={40} />
            </div>

            <Dropdown menu={{ items }} placement="bottomRight" arrow>
                <div className="cursor-pointer flex items-center gap-2 hover:opacity-80 transition-opacity p-2">
                    <Avatar size="default" icon={<UserOutlined />} className="bg-blue-500" />
                </div>
            </Dropdown>
        </Header>
    );
};

export default MainHeader;