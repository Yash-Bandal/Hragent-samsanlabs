import React from 'react';
import { Check, Loader2, Zap, Brain, FileSearch, Mail } from 'lucide-react';
import { AgentStatus } from '@/lib/api';

interface AgentTimelineProps {
    timeline: AgentStatus[];
    isProcessing?: boolean;
}

const AgentTimeline: React.FC<AgentTimelineProps> = ({ timeline, isProcessing }) => {
    const agentDisplayNames: Record<string, { name: string; icon: any; color: string }> = {
        'query_agent': {
            name: 'Query Analysis',
            icon: Brain,
            color: 'from-purple-500 to-pink-500'
        },
        'policy_agent': {
            name: 'Policy Validation',
            icon: FileSearch,
            color: 'from-blue-500 to-cyan-500'
        },
        'contract_agent': {
            name: 'Contract Search',
            icon: FileSearch,
            color: 'from-green-500 to-emerald-500'
        },
        'outlook_agent': {
            name: 'Email Draft',
            icon: Mail,
            color: 'from-orange-500 to-red-500'
        },
        'orchestrator': {
            name: 'Orchestration',
            icon: Zap,
            color: 'from-yellow-500 to-orange-500'
        }
    };

    return (
        <div className="glass-dark rounded-xl p-5 border border-white/20 shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white flex items-center space-x-2">
                    <Zap size={16} className="text-yellow-400" />
                    <span>Agent Execution Timeline</span>
                </h3>
                <div className="flex items-center space-x-2">
                    <span className="status-dot processing"></span>
                    <span className="text-xs text-white/60 font-mono">LIVE</span>
                </div>
            </div>

            {/* Timeline */}
            <div className="space-y-3">
                {timeline.map((agent, index) => {
                    const agentInfo = agentDisplayNames[agent.agent_name] || {
                        name: agent.agent_name,
                        icon: Zap,
                        color: 'from-gray-500 to-gray-600'
                    };
                    const Icon = agentInfo.icon;

                    return (
                        <div key={index} className="animate-slide-in" style={{ animationDelay: `${index * 0.1}s` }}>
                            <div className="flex items-start space-x-3 group">
                                {/* Icon with gradient background */}
                                <div className={`flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br ${agentInfo.color} flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform`}>
                                    {agent.status === 'completed' ? (
                                        <Check size={18} className="text-white" />
                                    ) : (
                                        <Loader2 size={18} className="text-white animate-spin" />
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-semibold text-white flex items-center space-x-2">
                                            <Icon size={14} className="text-white/80" />
                                            <span>{agentInfo.name}</span>
                                        </p>

                                        {/* Status badge */}
                                        <span className={`px-2 py-1 text-xs font-mono rounded-full ${agent.status === 'completed'
                                            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                            : agent.status === 'failed'
                                                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                                : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                            }`}>
                                            {agent.status.toUpperCase()}
                                        </span>
                                    </div>

                                    {agent.message && (
                                        <p className="text-xs text-white/60 mt-1 font-mono">{agent.message}</p>
                                    )}

                                    {/* Progress bar */}
                                    {agent.status === 'completed' && (
                                        <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full bg-gradient-to-r ${agentInfo.color} animate-fade-in`}
                                                style={{ width: '100%' }}
                                            ></div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Connector line */}
                            {index < timeline.length - 1 && (
                                <div className="ml-5 h-4 w-0.5 bg-gradient-to-b from-white/30 to-transparent"></div>
                            )}
                        </div>
                    );
                })}

                {/* Processing state */}
                {isProcessing && timeline.length === 0 && (
                    <div className="flex items-center space-x-3 animate-pulse">
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                            <Loader2 size={18} className="text-white animate-spin" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-white/80 font-mono">Initializing AI agents...</p>
                            <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 w-1/3 animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer stats & Reasoning */}
            <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
                {/* Reasoning Panel */}
                {(timeline.length > 0 || isProcessing) && (
                    <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                        <p className="text-[10px] uppercase tracking-wider text-white/40 mb-1 font-bold">Router Decision Reasoning</p>
                        <p className="text-xs text-white/80 font-mono leading-relaxed">
                            {timeline.some(a => a.agent_name === 'orchestrator' || a.agent_name === 'query_agent')
                                ? "Analyzing query intent and selecting appropriate agents..."
                                : "The system identified the core intent and routed it to the specialized agent(s) shown above."}
                        </p>
                    </div>
                )}

                <div className="flex items-center justify-between text-xs text-white/60 font-mono">
                    <span>Total Agents: {timeline.length}</span>
                    <span>Success Rate: {timeline.length > 0 ? Math.round((timeline.filter(a => a.status === 'completed').length / timeline.length) * 100) : 0}%</span>
                </div>
            </div>
        </div>
    );
};

export default AgentTimeline;
