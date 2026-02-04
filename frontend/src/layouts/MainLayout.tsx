import React, { useEffect } from 'react'
import MainHeader from '../components/commons/MainHeader'
import socketService from '../services/socketService'

const MainLayout = ({ children }: { children: React.ReactNode }) => {
    useEffect(() => {
        socketService.connect();

        return () => {
            socketService.disconnect();
        };
    }, []);

    return (
        <div className="flex flex-col w-full h-screen overflow-hidden bg-dark-bg">
            <MainHeader />
            <div className="flex-1 w-full overflow-hidden">
                {children}
            </div>
        </div>
    )
}

export default MainLayout