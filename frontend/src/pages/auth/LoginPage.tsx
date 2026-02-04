import React from 'react';
import { MainAuthLayout } from '../../layouts/auth/main';
import { LoginForm } from '../../components/auth/LoginForm';

export const LoginPage = () => {
    return (
        <MainAuthLayout>
            <LoginForm />
        </MainAuthLayout>
    );
};