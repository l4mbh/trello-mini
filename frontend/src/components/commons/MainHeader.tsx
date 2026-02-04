import React from 'react';
import { Layout, Avatar, Dropdown, type MenuProps, Image, Button } from 'antd';
import { UserOutlined, BellOutlined, LogoutOutlined, TeamOutlined } from '@ant-design/icons';
import { NavLink, useNavigate } from 'react-router-dom';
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
            label: <Button className='w-full' type='default' danger icon={<LogoutOutlined />} onClick={handleLogout}>Logout</Button>,
        },
    ];

    const notificationItems: MenuProps['items'] = [
        {
            key: 'notification',
            label: 'Notification',
            icon: <BellOutlined />,
        },
    ];

    return (
        <Header className="flex items-center justify-between px-5 !bg-dark-header border-b border-zinc-700">
            <div className="flex items-center justify-between">
                <Image src={logo} alt="Skipli Logo" preview={false} width={40} />
                <ul className='flex items-center gap-2 !mb-0 ml-5'>
                    <li className='flex items-center gap-2 cursor-pointer hover:bg-gray-700 rounded p-2 transition-colors'>
                        <NavLink to="/dashboard" className="!text-white font-bold text-lg !mb-0 hover:!text-gray-300">Dashboard</NavLink>
                    </li>
                </ul>
            </div>


            <div className="flex items-center gap-4">
                <Dropdown menu={{ items: notificationItems }} placement="bottomRight" arrow>
                    <Button type="text" shape="circle" icon={<BellOutlined className="!text-white hover:!text-gray-300 text-lg" />} />
                </Dropdown>
                <Dropdown menu={{ items }} placement="bottomRight" arrow>
                    <div className="cursor-pointer flex items-center gap-2 hover:opacity-80 transition-opacity p-2">
                        <Avatar size="default" icon={<UserOutlined />} className="bg-blue-500" />
                    </div>
                </Dropdown>
            </div>
        </Header>
    );
};

export default MainHeader;