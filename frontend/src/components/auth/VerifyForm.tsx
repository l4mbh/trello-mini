import { Button, Form, Input, message } from 'antd';
import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

const VerifyForm = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const email = searchParams.get('email');
    const [loading, setLoading] = useState(false);

    const handleVerify = async (values: { code: string }) => {
        if (!email) {
            message.error('Email missing. Please login again.');
            navigate('/login');
            return;
        }

        setLoading(true);
        try {

            try {
                await authService.signin(email, values.code);
                message.success('Logged in successfully!');
                navigate('/dashboard');
            } catch (signinError: any) {
                const errorMessage = signinError.response?.data?.error;
                if (errorMessage && errorMessage.includes('User not found')) {
                    const signupResponse = await authService.signup(email, values.code);
                    // set token to local storage
                    if (signupResponse.accessToken) {
                        localStorage.setItem('accessToken', signupResponse.accessToken);
                    }
                    message.success('Account created and logged in!');
                    navigate('/dashboard');
                } else {
                    throw signinError;
                }
            }
        } catch (error: any) {
            console.error(error);
            message.error(error.response?.data?.error || 'Verification failed. Please check your code.');
        } finally {
            setLoading(false);
        }
    };

    const [cooldown, setCooldown] = useState(0);

    const handleResend = async () => {
        if (cooldown > 0) return;

        if (!email) {
            message.error('Email missing. Please login again.');
            navigate('/login');
            return;
        }

        setCooldown(60);
        const timer = setInterval(() => {
            setCooldown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        try {
            await authService.sendVerificationCode(email);
            message.success('Verification code sent');
        } catch (error: any) {
            console.error(error);
            message.error(error.response?.data?.error || 'Failed to send verification code');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center w-full max-w-full border border-gray-200 p-5 py-20">
            <h1 className='text-3xl font-bold mb-4'>Email verification</h1>
            <p className='text-gray-600 mb-4'>Please enter the code sent to {email}</p>
            <Form layout="vertical" className="flex w-full max-w-full flex-col" onFinish={handleVerify}>
                <Form.Item name="code" className="!w-full !max-w-full mb-0"
                    rules={[
                        { required: true, message: 'Code can not be empty' },
                    ]}
                >
                    <Input type="text" placeholder="Enter your code" className="w-full h-10 rounded-md border border-gray-300 p-2 !bg-white !text-black placeholder:!text-gray-400" />
                </Form.Item>
                <Form.Item className="!w-full !max-w-full mb-0">
                    <Button type="primary" size="large" className='w-full rounded-md' htmlType="submit" loading={loading}>Submit</Button>
                </Form.Item>
                <Form.Item className="!w-full !max-w-full mb-0 text-center">
                    {/* cooldown 60s */}
                    <p className={cooldown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-blue-500 cursor-pointer'} onClick={handleResend}>{cooldown > 0 ? `Resend Code (${cooldown}s)` : 'Resend Code'}</p>
                </Form.Item>
            </Form>
        </div>
    );
}

export default VerifyForm;