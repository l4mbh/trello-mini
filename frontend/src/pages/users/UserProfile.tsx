import React, { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { userService } from '../../services/userService';
import { Form, Input, Button, message } from 'antd';
import type { User } from '../../types/auth.types';

const UserProfile = () => {
    const [user, setUser] = useState<User | null>(null);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [initialName, setInitialName] = useState('');
    const [initialEmail, setInitialEmail] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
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
        fetchUser();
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

    const hasChanges = name !== initialName || email !== initialEmail;

    return (
        <div className='p-5 mt-5 bg-dark-header border border-zinc-700 rounded-lg w-1/3 mx-auto shadow-lg'>
            <h1 className='text-2xl font-bold mb-5 text-white'>User Profile</h1>
            <Form layout='vertical'>
                <Form.Item label={<span className="text-white">ID:</span>} >
                    <Input value={user?.id} disabled className="bg-zinc-800 text-white border-zinc-600 disabled:bg-zinc-900 disabled:text-zinc-500" />
                </Form.Item>
                <Form.Item label={<span className="text-white">Email:</span>} >
                    <Input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="bg-zinc-800 text-white border-zinc-600 placeholder-zinc-500 focus:bg-zinc-800 focus:text-white"
                    />
                </Form.Item>
                <Form.Item label={<span className="text-white">Name:</span>} >
                    <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="bg-zinc-800 text-white border-zinc-600 placeholder-zinc-500 focus:bg-zinc-800 focus:text-white"
                    />
                </Form.Item>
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