import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

export const PublicRoute = () => {
    const token = localStorage.getItem('accessToken');

    if (token) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};
