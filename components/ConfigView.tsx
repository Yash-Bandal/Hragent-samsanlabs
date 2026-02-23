'use client';

import React, { useState, useEffect } from 'react';
import { Sliders, Save, Database, Layout, Target, Key } from 'lucide-react';

interface ConfigState {
    llmProvider: 'groq' | 'openai' | 'copilot' | 'default';
    apiKeys: {
        groq: string;
        openai: string;
        copilot: string;
        default?: string;
    };
    matchStructure: 'individual' | 'common';
    commonMode: 'cv' | 'jd';
    cutoffPercentage: number;
}

const ConfigView: React.FC = () => {
    const [config, setConfig] = useState<ConfigState>({
        llmProvider: 'groq',
        apiKeys: {
            groq: '',
            openai: '',
            copilot: '',
        },
        matchStructure: 'individual',
        commonMode: 'cv',
        cutoffPercentage: 80,
    });

    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    useEffect(() => {
        // Load config from backend
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!backendUrl) throw new Error('Backend URL not configured');
            const response = await fetch(`${backendUrl}/api/config`, {
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setConfig(data);
            }
        } catch (error) {
            console.error('Failed to fetch config:', error);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        setMessage(null);
        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL;
            if (!backendUrl) throw new Error('Backend URL not configured');
            const response = await fetch(`${backendUrl}/api/config`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config),
                credentials: 'include'
            });
            if (response.ok) {
                setMessage({ type: 'success', text: 'Configuration saved successfully!' });
            } else {
                setMessage({ type: 'error', text: 'Failed to save configuration.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Error connecting to server.' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 overflow-y-auto pb-10">
            <div className="max-w-4xl mx-auto w-full px-6 py-8">
                <div className="flex items-center space-x-3 mb-8">
                    <div className="p-3 bg-outlook-blue rounded-xl shadow-lg">
                        <Sliders className="text-white" size={24} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 font-mono tracking-tight">Configuration</h1>
                        <p className="text-gray-500 font-mono text-sm uppercase tracking-widest">System settings & parameters</p>
                    </div>
                </div>

                {message && (
                    <div className={`mb-6 p-4 rounded-lg border font-mono text-sm ${message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
                        }`}>
                        {message.text}
                    </div>
                )}

                <div className="space-y-6">
                    {/* LLM Provider & API Keys */}
                    <div className="glass-white p-8 rounded-2xl shadow-sm border border-gray-200 space-y-6 transition-all hover:shadow-md">
                        <div className="flex items-center space-x-2 pb-2 border-b border-gray-100">
                            <Key size={18} className="text-outlook-blue" />
                            <h2 className="text-lg font-semibold text-gray-800">LLM Provider Settings</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <label className="block text-sm font-medium text-gray-700">Select Provider</label>
                                <div className="space-y-3">
                                    {['default', 'groq', 'openai', 'copilot'].map((provider) => (
                                        <label key={provider} className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all ${config.llmProvider === provider ? 'bg-outlook-blue/5 border-outlook-blue shadow-sm' : 'border-gray-200 hover:bg-gray-50'}`}>
                                            <input
                                                type="radio"
                                                name="llmProvider"
                                                className="w-4 h-4 text-outlook-blue"
                                                checked={config.llmProvider === provider}
                                                onChange={() => setConfig({ ...config, llmProvider: provider as any })}
                                            />
                                            <div className="ml-3">
                                                <span className="capitalize font-medium text-gray-800">
                                                    {provider === 'default' ? 'System Default (Managed)' : provider}
                                                </span>
                                                {provider === 'default' && (
                                                    <p className="text-[10px] text-gray-400 font-mono italic">Uses system-provided keys automatically</p>
                                                )}
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className={`space-y-4 transition-all ${config.llmProvider === 'default' ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                                <label className="block text-sm font-medium text-gray-700">API Key</label>
                                <input
                                    type="password"
                                    disabled={config.llmProvider === 'default'}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-outlook-blue focus:border-transparent transition-all outline-none disabled:bg-gray-100"
                                    placeholder={config.llmProvider === 'default' ? 'Not required for system default' : `Enter your ${config.llmProvider} API key`}
                                    value={config.llmProvider === 'default' ? '' : config.apiKeys[config.llmProvider as keyof typeof config.apiKeys] || ''}
                                    onChange={(e) => {
                                        if (config.llmProvider !== 'default') {
                                            setConfig({
                                                ...config,
                                                apiKeys: { ...config.apiKeys, [config.llmProvider]: e.target.value }
                                            } as any)
                                        }
                                    }}
                                />
                                <p className="text-xs text-gray-400 italic font-mono uppercase tracking-tighter">Your keys are encrypted and stored securely.</p>
                            </div>
                        </div>
                    </div>

                    {/* Match Structure */}
                    <div className="glass-white p-8 rounded-2xl shadow-sm border border-gray-200 space-y-6 transition-all hover:shadow-md">
                        <div className="flex items-center space-x-2 pb-2 border-b border-gray-100">
                            <Layout size={18} className="text-outlook-blue" />
                            <h2 className="text-lg font-semibold text-gray-800">Matching Architecture</h2>
                        </div>

                        <div className="flex flex-col space-y-4">
                            <div className="flex bg-gray-100 p-1.5 rounded-xl self-start">
                                <button
                                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${config.matchStructure === 'individual' ? 'bg-white shadow-md text-outlook-blue' : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                    onClick={() => setConfig({ ...config, matchStructure: 'individual' })}
                                >
                                    Individual
                                </button>
                                <button
                                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${config.matchStructure === 'common' ? 'bg-white shadow-md text-outlook-blue' : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                    onClick={() => setConfig({ ...config, matchStructure: 'common' })}
                                >
                                    Common
                                </button>
                            </div>
                            <p className="text-sm text-gray-500 max-w-2xl px-1">
                                {config.matchStructure === 'individual'
                                    ? "Matches stay isolated within the user's personal folders. Suitable for specific targeted evaluations."
                                    : "Matches are performed across all user directories in the common pool. Ideal for matching candidates or jobs globally."}
                            </p>
                        </div>

                        {config.matchStructure === 'common' && (
                            <div className="pt-6 border-t border-gray-100 animate-in fade-in slide-in-from-top-4">
                                <label className="block text-sm font-medium text-gray-700 mb-3">Matching Mode (Cross-User)</label>
                                <div className="flex space-x-4">
                                    {['cv', 'jd'].map((mode) => (
                                        <button
                                            key={mode}
                                            className={`px-6 py-2.5 rounded-xl border text-sm font-medium transition-all ${config.commonMode === mode ? 'bg-outlook-blue text-white border-outlook-blue shadow-lg' : 'bg-white text-gray-600 border-gray-200 hover:border-outlook-blue hover:text-outlook-blue'
                                                }`}
                                            onClick={() => setConfig({ ...config, commonMode: mode as any })}
                                        >
                                            Match {mode === 'cv' ? 'All CVs' : 'All JDs'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Thresholds */}
                    <div className="glass-white p-8 rounded-2xl shadow-sm border border-gray-200 space-y-6 transition-all hover:shadow-md">
                        <div className="flex items-center space-x-2 pb-2 border-b border-gray-100">
                            <Target size={18} className="text-outlook-blue" />
                            <h2 className="text-lg font-semibold text-gray-800">Performance Thresholds</h2>
                        </div>

                        <div className="space-y-6">
                            <div className="flex justify-between items-center px-1">
                                <label className="text-sm font-medium text-gray-700">Cut-off Percentage</label>
                                <span className="px-3 py-1 bg-outlook-blue/10 text-outlook-blue rounded-full font-bold text-lg">{config.cutoffPercentage}%</span>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-outlook-blue"
                                value={config.cutoffPercentage}
                                onChange={(e) => setConfig({ ...config, cutoffPercentage: parseInt(e.target.value) })}
                            />
                            <div className="flex justify-between text-xs text-gray-400 font-mono">
                                <span>RELAXED</span>
                                <span>STRICT</span>
                            </div>
                            <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100 font-medium italic">
                                Results with match scores below <span className="font-bold text-outlook-blue">{config.cutoffPercentage}%</span> will be automatically excluded from results and notifications.
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end pt-4">
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center space-x-2 px-8 py-3.5 bg-outlook-blue text-white rounded-2xl hover:bg-outlook-darkblue disabled:bg-gray-400 transition-all font-bold shadow-xl hover:shadow-outlook-blue/20 active:scale-95"
                        >
                            {isSaving ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <Save size={18} />
                            )}
                            <span>Save Configuration</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfigView;
