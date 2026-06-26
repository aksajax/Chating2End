import React from 'react';
import Sidebar from '../components/Sidebar';
import { Outlet } from 'react-router-dom';

const Dashboard = () => {
    return (
        <div className="flex h-screen overflow-hidden">
            {/* Left Sidebar */}
            <Sidebar />

            {/* Right Main Content (Chat Window yahan dikhegi) */}
            <main className="flex-1 relative overflow-y-auto bg-gray-100">
                <Outlet /> 
                {/* Outlet ka matlab: Jab /chat/:id par jayenge, toh Chat.jsx yahan load hoga */}
                {!window.location.pathname.includes('/chat/') && (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        <p>Select a friend to start chatting</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;