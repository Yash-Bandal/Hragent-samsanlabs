'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import InboxView from '@/components/InboxView';
import LoginPage from '@/components/LoginPage';
import ChatPanel from '@/components/ChatPanel';
import RecruitmentView from '@/components/RecruitmentView';
import ConfigView from '@/components/ConfigView';

export default function Home() {
    const [activeView, setActiveView] = useState('inbox');
    const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
    const [userInfo, setUserInfo] = useState<any>(null);

    // Check authentication status
    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // Increased to 15 seconds

        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!backendUrl) throw new Error('Backend URL not defined');
            const response = await fetch(`${backendUrl}/auth/check`, {
                credentials: 'include',
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                const data = await response.json();
                setIsAuthenticated(data.authenticated || false);
                if (data.authenticated) {
                    setUserInfo(data.user);
                }
            } else {
                setIsAuthenticated(false);
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.error('Auth check timed out after 15s');
            } else {
                console.error('Auth check failed:', error);
            }
            setIsAuthenticated(false);
        } finally {
            clearTimeout(timeoutId);
        }
    };

    const handleLogout = async () => {
        try {
            // Clear local storage
            localStorage.removeItem('is_authenticated');
            localStorage.removeItem('user_info');

            const backendUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!backendUrl) throw new Error('Backend URL not defined');
            await fetch(`${backendUrl}/auth/logout`, {
                method: 'POST',
                credentials: 'include',
            });
            setIsAuthenticated(false);
            setUserInfo(null);
        } catch (error) {
            console.error('Logout failed:', error);
            // Still clear UI state even if backend logout fails
            setIsAuthenticated(false);
            setUserInfo(null);
        }
    };

    // Show loading while checking auth
    if (isAuthenticated === null) {
        return (
            <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
                <div className="text-center">
                    <div className="spinner mx-auto mb-4"></div>
                    <p className="text-white font-mono">Loading...</p>
                </div>
            </div>
        );
    }

    // Show login page if not authenticated
    if (!isAuthenticated) {
        return <LoginPage onLogin={checkAuth} />;
    }

    const renderView = () => {
        switch (activeView) {
            case 'inbox':
                return <InboxView />;
            case 'chat':
                return <ChatPanel />;
            case 'recruitment':
                return <RecruitmentView />;
            case 'configure':
                return <ConfigView />;
            case 'settings':
                return (
                    <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-900 to-gray-800">
                        <div className="text-center glass-dark p-12 rounded-2xl border border-white/20">
                            <h2 className="text-3xl font-bold text-white mb-3 gradient-text">Settings</h2>
                            <p className="text-white/60 font-mono mb-6">Logged in as: {userInfo?.displayName || userInfo?.email}</p>
                            <button
                                onClick={handleLogout}
                                className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                );
            default:
                return <InboxView />;
        }
    };

    return (
        <main className="flex h-screen overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800">
            <Sidebar activeView={activeView} onViewChange={setActiveView} />

            <div className="flex-1 overflow-hidden">
                {renderView()}
            </div>
        </main>
    );
}
