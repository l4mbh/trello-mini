import { Button, Form, Image, Input, message } from 'antd';
import logo from '../../assets/skipli-logo.png';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { useState } from 'react';

export const LoginForm = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (values: { email: string }) => {
        setLoading(true);
        try {
            await authService.sendVerificationCode(values.email);
            message.success('Verification code sent to your email!');
            navigate(`/verify?email=${encodeURIComponent(values.email)}`);
        } catch (error: any) {
            console.error(error);
            message.error(error.response?.data?.error || 'Failed to send code. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-full border border-gray-200 p-5 py-10">
            <div className='my-5'>
                <Image src={logo} alt="Logo" width={50} height={50} />
            </div>
            <p>Login to continue</p>
            <Form layout="vertical" className="flex w-full max-w-full flex-col" onFinish={handleSubmit}>
                <Form.Item name="email" className="!w-full !max-w-full mb-0"
                    rules={[
                        { required: true, message: 'Please enter your email' },
                        { type: 'email', message: 'Please enter a valid email' },
                    ]}
                >
                    <Input type="email" placeholder="Enter your email" className="w-full h-10 rounded-md border border-gray-300 p-2 !bg-white !text-black placeholder:!text-gray-400" />
                </Form.Item>
                <Form.Item className="!w-full !max-w-full mb-0">
                    <Button type="primary" size="large" className='w-full rounded-md' htmlType="submit" loading={loading}>Login</Button>
                </Form.Item>
            </Form>
        </div>
    );
};