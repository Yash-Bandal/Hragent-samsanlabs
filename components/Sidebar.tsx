import { Mail, FileText, FileCheck, Settings, HelpCircle, Activity, LogOut, Bot, Briefcase, Sliders } from 'lucide-react';

interface SidebarProps {
    activeView: string;
    onViewChange: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
    const menuItems = [
        { id: 'inbox', label: 'Inbox', icon: Mail },
        { id: 'chat', label: 'AI Assistant', icon: Activity },
        { id: 'recruitment', label: 'Recruitment', icon: Briefcase },
        { id: 'configure', label: 'Configure', icon: Sliders },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <div className="w-20 bg-gradient-dark relative overflow-hidden">
            {/* Animated background pattern */}
            <div className="absolute inset-0 tech-grid opacity-30"></div>

            <div className="relative z-10 flex flex-col items-center py-6 space-y-8">
                {/* Logo with glow effect */}
                <div className="w-12 h-12 bg-gradient-tech rounded-xl flex items-center justify-center shadow-glow pulse-glow">
                    <span className="text-white font-bold text-2xl neon-glow">O</span>
                </div>

                {/* Status indicator */}
                <div className="flex items-center space-x-2">
                    <span className="status-dot active"></span>
                    <span className="text-xs text-white/60 font-mono">LIVE</span>
                </div>

                <div className="flex-1 flex flex-col space-y-3 pt-4">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeView === item.id;

                        return (
                            <button
                                key={item.id}
                                onClick={() => onViewChange(item.id)}
                                className={`group relative p-3 rounded-xl transition-all duration-300 ${isActive
                                    ? 'bg-gradient-tech text-white shadow-glow'
                                    : 'text-white/60 hover:text-white hover:bg-white/10'
                                    }`}
                                title={item.label}
                            >
                                <Icon size={24} />

                                {/* Tooltip */}
                                <div className="absolute left-full ml-4 px-3 py-1 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                    {item.label}
                                </div>

                                {/* Active indicator */}
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"></div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Footer info */}
                <div className="text-center">
                    <div className="text-xs text-white/40 font-mono">v1.0.0</div>
                    <div className="text-xs text-white/40 font-mono mt-1">AI</div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
