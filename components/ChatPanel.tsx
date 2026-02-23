import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot } from 'lucide-react';
import { apiService, ChatResponse } from '@/lib/api';
import AgentTimeline from './AgentTimeline';

interface Message {
    id: string;
    type: 'user' | 'bot';
    content: string;
    timestamp: Date;
    agentTimeline?: ChatResponse['agent_timeline'];
    executionTime?: number;
}

const ChatPanel: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            type: 'bot',
            content: 'Hello! I\'m your Outlook AI Assistant. I can help you with policy checks, contract lookups, and email drafting. How can I assist you today?',
            timestamp: new Date(),
        }
    ]);
    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Contract selection state
    const [contracts, setContracts] = useState<{ id: string, name: string }[]>([]);
    const [selectedContractId, setSelectedContractId] = useState<string>("");

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Fetch available contracts
    useEffect(() => {
        const fetchContracts = async () => {
            try {
                // Ideally this would be a proper API call
                const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
                const response = await fetch(`${backendUrl}/api/contracts/list`);
                const data = await response.json();
                if (data.contracts) {
                    setContracts(data.contracts);
                }
            } catch (error) {
                console.error("Failed to fetch contracts", error);
            }
        };
        fetchContracts();
    }, []);

    const handleSend = async () => {
        if (!input.trim() || isProcessing) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            type: 'user',
            content: input,
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsProcessing(true);

        try {
            const response = await apiService.sendMessage({
                query: input,
                session_id: sessionId || undefined,
                contract_id: selectedContractId || undefined // Pass selected contract ID
            });

            if (!sessionId) {
                setSessionId(response.session_id);
            }

            const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                type: 'bot',
                content: response.response,
                timestamp: new Date(),
                agentTimeline: response.agent_timeline,
                executionTime: response.execution_time,
            };

            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                type: 'bot',
                content: 'Sorry, I encountered an error processing your request. Please make sure the backend server is running.',
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMessage]);
            console.error('Error sending message:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <div className="border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold text-gray-800">AI Assistant</h2>
                    <p className="text-sm text-gray-500">Ask about policies, contracts, or drafting emails</p>
                </div>

                {/* Contract Selector */}
                <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">Context:</span>
                    <select
                        value={selectedContractId}
                        onChange={(e) => setSelectedContractId(e.target.value)}
                        className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:border-outlook-blue"
                    >
                        <option value="">Full Knowledge Base</option>
                        {contracts.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {messages.map((message) => (
                    <div key={message.id}>
                        <div className={`flex items-start space-x-3 ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                            }`}>
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${message.type === 'user'
                                ? 'bg-outlook-blue text-white'
                                : 'bg-gray-200 text-gray-600'
                                }`}>
                                {message.type === 'user' ? <User size={18} /> : <Bot size={18} />}
                            </div>

                            <div className={`flex-1 max-w-2xl ${message.type === 'user' ? 'text-right' : ''
                                }`}>
                                <div className={`inline-block px-4 py-2 rounded-lg ${message.type === 'user'
                                    ? 'bg-outlook-blue text-white'
                                    : 'bg-gray-100 text-gray-900'
                                    }`}>
                                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                </div>

                                <p className="text-xs text-gray-500 mt-1" suppressHydrationWarning>
                                    {message.timestamp.toLocaleTimeString()}
                                    {message.executionTime && ` • ${message.executionTime.toFixed(2)}s`}
                                </p>
                            </div>
                        </div>

                        {/* Agent Timeline for bot messages */}
                        {message.type === 'bot' && message.agentTimeline && message.agentTimeline.length > 0 && (
                            <div className="ml-11 mt-2 max-w-2xl">
                                <AgentTimeline timeline={message.agentTimeline} />
                            </div>
                        )}
                    </div>
                ))}

                {isProcessing && (
                    <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                            <Bot size={18} className="text-gray-600" />
                        </div>
                        <div className="inline-block px-4 py-2 rounded-lg bg-gray-100">
                            <div className="flex space-x-2">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 px-6 py-4">
                <div className="flex space-x-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask about policies, contracts, or email drafting..."
                        disabled={isProcessing}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-outlook-blue focus:border-transparent disabled:bg-gray-100"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isProcessing}
                        className="px-6 py-2 bg-outlook-blue text-white rounded-lg hover:bg-outlook-darkblue disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                        <Send size={18} />
                        <span>Send</span>
                    </button>
                </div>

                <div className="mt-2 text-xs text-gray-500">
                    Example: "Is policy POL123 completed? If yes, which contract applies?"
                </div>
            </div>
        </div>
    );
};

export default ChatPanel;
