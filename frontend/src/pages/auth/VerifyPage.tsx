import React from 'react';
import { MainAuthLayout } from '../../layouts/auth/main';
import VerifyForm from '../../components/auth/VerifyForm';

export const VerifyPage = () => {
    return (
        <MainAuthLayout>
            <VerifyForm />
        </MainAuthLayout>
    );
};
