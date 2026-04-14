import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import GlobalChatbot from '../components/GlobalChatbot';

const MainLayout = ({ children }) => {
    return (
        <div className="flex flex-col min-h-screen font-inter text-white" style={{ background: '#000' }}>
            <Navbar />
            <div className="flex flex-1">
                <Sidebar />
                <main className="flex-1 transition-all duration-300 md:ml-52 p-6 pt-24">
                    {children}
                </main>
            </div>
            <GlobalChatbot />
        </div>
    );
};

export default MainLayout;
