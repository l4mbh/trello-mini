import React from 'react'
import MainHeader from '../components/commons/MainHeader'

const MainLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="flex flex-col w-full min-h-screen bg-dark-bg">
            <MainHeader />
            <div className="flex-1 w-full p-5">
                {children}
            </div>
        </div>
    )
}

export default MainLayout