import React from 'react';
import pic1 from '../../assets/auth-page/pic1.png';
import pic2 from '../../assets/auth-page/pic2.png';

export const MainAuthLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <main className="relative flex flex-col items-center justify-center h-screen bg-white overflow-hidden">
            <section className="relative z-10 flex flex-col items-center justify-center w-full max-w-md">
                {children}
            </section>
            <img src={pic1} className="absolute bottom-0 left-0 object-contain max-h-[40vh] w-auto" />
            <img src={pic2} className="absolute bottom-0 right-0 object-contain max-h-[40vh] w-auto" />
        </main>
    );
};