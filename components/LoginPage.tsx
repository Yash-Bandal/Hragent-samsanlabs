import React from 'react';
import { LogIn, Mail, Shield, Zap } from 'lucide-react';

interface LoginPageProps {
    onLogin: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
    const [email, setEmail] = React.useState('hragent@samsanlabs.com');
    const [password, setPassword] = React.useState('Newyork@100');
    const [error, setError] = React.useState('');

    const handleLogin = () => {
        setError('');

        if (email === 'hragent@samsanlabs.com' && password === 'Newyork@100') {
            // Redirect to backend auth endpoint to start real Microsoft OAuth
            const backendUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!backendUrl) {
                console.error('NEXT_PUBLIC_API_URL not defined');
                setError('Configuration error: API URL not set');
                return;
            }
            const loginUrl = new URL(`${backendUrl}/auth/login`);
            loginUrl.searchParams.append('email', email);
            window.location.href = loginUrl.toString();
        } else {
            setError('Unauthorized access request.');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center p-4">
            {/* Animated background */}
            <div className="absolute inset-0 tech-grid opacity-20"></div>

            {/* Login card */}
            <div className="relative z-10 glass-dark rounded-3xl p-12 max-w-md w-full border border-white/20 shadow-2xl">
                {/* Logo */}
                <div className="flex justify-center mb-8">
                    <div className="w-20 h-20 bg-gradient-tech rounded-2xl flex items-center justify-center shadow-glow pulse-glow">
                        <Mail size={40} className="text-white" />
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-4xl font-bold text-white text-center mb-1">
                    Outlook AI
                </h1>
                <p className="text-white/70 text-center mb-8 font-mono text-xs">
                    Restrictive Access Node
                </p>

                {error && (
                    <div className="mb-6 p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center font-mono">
                        {error}
                    </div>
                )}

                {/* Email Input (Read-only) */}
                <div className="space-y-2 mb-12">
                    <label className="text-white/70 text-[10px] font-mono ml-1">AUTHORIZED EMAIL</label>
                    <div className="relative">
                        <input
                            type="email"
                            value={email}
                            readOnly
                            className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white/50 cursor-not-allowed font-mono text-sm"
                        />
                    </div>
                </div>

                {/* Login button */}
                <button
                    onClick={handleLogin}
                    className="w-full bg-white hover:bg-gray-100 text-gray-900 font-bold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center justify-center space-x-3 group"
                >
                    <Shield size={20} className="text-blue-600" />
                    <span>LOGIN</span>
                    <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Footer */}
                <p className="text-white/50 text-[10px] text-center mt-8 font-mono uppercase tracking-widest">
                    Secure Terminal • Restricted Access
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
