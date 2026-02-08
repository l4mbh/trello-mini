import React, { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { userService } from '../../services/userService';
import { githubService } from '../../services/githubService';
import { Form, Input, Button, message, Divider, Tag } from 'antd';
import { GithubOutlined, DisconnectOutlined, CheckCircleOutlined, UserOutlined, MailOutlined } from '@ant-design/icons';
import type { User } from '../../types/auth.types';

const UserProfile = () => {
    const [user, setUser] = useState<User | null>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [initialName, setInitialName] = useState('');
    const [initialEmail, setInitialEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [githubLoading, setGithubLoading] = useState(false);

    const fetchUser = async () => {
        const currentUser = authService.getCurrentUser();
        if (currentUser?.id) {
            try {
                const userData = await userService.getUser(currentUser.id);
                setUser(userData);
                setName(userData.name || '');
                setInitialName(userData.name || '');
                setEmail(userData.email || '');
                setInitialEmail(userData.email || '');
            } catch (error) {
                console.error("Failed to load user data", error);
                message.error('Failed to load user data');
            }
        }
    };

    useEffect(() => {
        fetchUser();

        const handleMessage = (event: MessageEvent) => {
            if (event.origin === window.location.origin && event.data.type === 'GITHUB_CONNECTED') {
                if (event.data.data.success) {
                    message.success('GitHub connected successfully!');
                    fetchUser(); // Refresh user data to show connected state
                } else {
                    message.error('Failed to connect GitHub.');
                }
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    const handleSave = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const updatedUser = await userService.updateUser(user.id, { name, email });
            setUser(updatedUser);
            setInitialName(updatedUser.name || '');
            setInitialEmail(updatedUser.email || '');
            message.success('User profile updated successfully');
        } catch (error) {
            console.error("Failed to update profile", error);
            message.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleConnectGithub = async () => {
        setGithubLoading(true);
        try {
            const { url } = await githubService.connect();
            if (url) {
                const width = 600;
                const height = 700;
                const left = window.screen.width / 2 - width / 2;
                const top = window.screen.height / 2 - height / 2;
                window.open(url, 'GithubAuth', `width=${width},height=${height},left=${left},top=${top}`);
            }
        } catch (error) {
            console.error('Failed to initiate GitHub connection', error);
            message.error('Failed to initiate GitHub connection');
        } finally {
            setGithubLoading(false);
        }
    };

    const handleDisconnectGithub = async () => {
        setGithubLoading(true);
        try {
            await githubService.disconnect();
            message.success('GitHub disconnected successfully');
            fetchUser();
        } catch (error) {
            console.error('Failed to disconnect GitHub', error);
            message.error('Failed to disconnect GitHub');
        } finally {
            setGithubLoading(false);
        }
    };

    const hasChanges = name !== initialName || email !== initialEmail;

    return (
        <div className='p-5 mt-5 bg-dark-header border border-zinc-700 rounded-lg w-1/3 mx-auto shadow-lg'>
            <h1 className='text-2xl font-bold mb-5 text-white'><UserOutlined className="mr-2 text-white" />User Profile</h1>
            <Divider className="bg-zinc-600" />
            <Form layout='vertical'>
                <h3 className="text-white text-lg font-semibold mb-2">User Information</h3>
                <div className="mb-4 bg-zinc-800 p-3 rounded-lg border border-zinc-600">
                    <Form.Item label={<span className="text-white flex items-center !text-sm !font-bold">ID:</span>} >
                        <Input prefix={<UserOutlined className="mr-2 text-white" />} value={user?.id} disabled className="bg-zinc-800 text-white border-zinc-600 disabled:bg-zinc-900 disabled:text-zinc-500" />
                    </Form.Item>
                    <Form.Item label={<span className="text-white flex items-center !text-sm !font-bold">Email:</span>} >
                        <Input prefix={<MailOutlined className="mr-2 text-white" />}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            className="bg-zinc-800 text-white border-zinc-600 placeholder-zinc-500 focus:bg-zinc-800 focus:text-white"
                        />
                    </Form.Item>
                    <Form.Item label={<span className="text-white flex items-center !text-sm !font-bold">Name:</span>} >
                        <Input prefix={<UserOutlined className="mr-2 text-white" />}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your name"
                            className="bg-zinc-800 text-white border-zinc-600 placeholder-zinc-500 focus:bg-zinc-800 focus:text-white"
                        />
                    </Form.Item>
                </div>

                <Divider className="bg-zinc-700" />

                <div className="mb-4">
                    <h3 className="text-white text-lg font-semibold mb-2">GitHub Integration</h3>
                    {user?.github_integration?.is_connected ? (
                        <div className="flex items-center justify-between bg-zinc-800 p-3 rounded border border-zinc-600">
                            <div className="flex items-center">
                                <GithubOutlined className="text-2xl text-white mr-3" />
                                <div>
                                    <div className="text-white font-medium">Connected as <span className="font-bold text-blue-500">{user.github_integration.github_username}</span></div>
                                    <div className="text-zinc-400 text-xs">ID: {user.github_integration.github_id}</div>
                                </div>
                            </div>
                            <Button
                                danger
                                icon={<DisconnectOutlined />}
                                onClick={handleDisconnectGithub}
                                loading={githubLoading}
                            >
                                Disconnect
                            </Button>
                        </div>
                    ) : (
                        <div className="bg-zinc-800 p-3 rounded border border-zinc-600">
                            <p className="text-zinc-400 mb-3 text-sm">Connect your GitHub account to link attachments directly from repositories.</p>
                            <Button
                                type="primary"
                                icon={<GithubOutlined />}
                                onClick={handleConnectGithub}
                                loading={githubLoading}
                                className="w-full bg-black hover:bg-zinc-900 border-zinc-600"
                            >
                                Connect to GitHub
                            </Button>
                        </div>
                    )}
                </div>

                <Divider className="bg-zinc-700" />

                {hasChanges && (
                    <Form.Item>
                        <Button type="primary" onClick={handleSave} loading={loading} className="w-full bg-blue-600 border-none hover:bg-blue-500">
                            Save Changes
                        </Button>
                    </Form.Item>
                )}
            </Form>
        </div>
    );
};

export default UserProfile;