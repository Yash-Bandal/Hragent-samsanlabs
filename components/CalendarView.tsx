import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Users, Video, RefreshCw } from 'lucide-react';

interface CalendarEvent {
    subject: string;
    start: { dateTime: string };
    end: { dateTime: string };
    location?: { displayName?: string };
    organizer?: { emailAddress?: { name?: string } };
    isOnlineMeeting: boolean;
    onlineMeetingUrl?: string;
}

const CalendarView: React.FC = () => {
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [contractMeetings, setContractMeetings] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCalendar = async () => {
        setLoading(true);
        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL;
            const response = await fetch(`${backendUrl}/api/calendar/events?days=7`, {
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                setEvents(data.events || []);
                setContractMeetings(data.contract_meetings || []);
            }
        } catch (error) {
            console.error('Error fetching calendar:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCalendar();
    }, []);

    const formatDateTime = (dateTimeStr: string) => {
        const date = new Date(dateTimeStr);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    const isContractMeeting = (event: CalendarEvent) => {
        return contractMeetings.some(cm => cm.subject === event.subject);
    };

    return (
        <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 to-gray-800">
            {/* Header */}
            <div className="glass-dark border-b border-white/10 px-8 py-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
                            <Calendar className="text-blue-400" />
                            <span>Outlook Calendar</span>
                        </h2>
                        <p className="text-sm text-white/60 mt-1 font-mono">
                            {contractMeetings.length} contract-related meetings
                        </p>
                    </div>

                    <button
                        onClick={fetchCalendar}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors flex items-center space-x-2"
                    >
                        <RefreshCw size={18} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* Events List */}
            <div className="flex-1 overflow-y-auto p-8">
                {loading ? (
                    <div className="text-center py-12">
                        <RefreshCw className="w-12 h-12 text-white/40 animate-spin mx-auto mb-4" />
                        <p className="text-white/60 font-mono">Loading calendar...</p>
                    </div>
                ) : events.length === 0 ? (
                    <div className="text-center py-12">
                        <Calendar className="w-12 h-12 text-white/40 mx-auto mb-4" />
                        <p className="text-white/60 font-mono">No upcoming events</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {events.map((event, index) => (
                            <div
                                key={index}
                                className={`glass-dark rounded-xl p-6 border ${isContractMeeting(event)
                                    ? 'border-purple-500/50 bg-purple-500/10'
                                    : 'border-white/20'
                                    } card-hover`}
                            >
                                <div className="flex items-start space-x-4">
                                    <div className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${isContractMeeting(event)
                                        ? 'bg-purple-500/20 text-purple-400'
                                        : 'bg-blue-500/20 text-blue-400'
                                        }`}>
                                        <Calendar size={24} />
                                    </div>

                                    <div className="flex-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-lg font-semibold text-white">{event.subject}</h3>
                                            {isContractMeeting(event) && (
                                                <span className="px-3 py-1 text-xs font-mono rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
                                                    CONTRACT
                                                </span>
                                            )}
                                        </div>

                                        <div className="space-y-2 text-sm text-white/70">
                                            <div className="flex items-center space-x-2">
                                                <Clock size={16} className="text-white/40" />
                                                <span className="font-mono">
                                                    {formatDateTime(event.start.dateTime)} - {formatDateTime(event.end.dateTime)}
                                                </span>
                                            </div>

                                            {event.location?.displayName && (
                                                <div className="flex items-center space-x-2">
                                                    <MapPin size={16} className="text-white/40" />
                                                    <span>{event.location.displayName}</span>
                                                </div>
                                            )}

                                            {event.organizer?.emailAddress?.name && (
                                                <div className="flex items-center space-x-2">
                                                    <Users size={16} className="text-white/40" />
                                                    <span>{event.organizer.emailAddress.name}</span>
                                                </div>
                                            )}

                                            {event.isOnlineMeeting && event.onlineMeetingUrl && (
                                                <div className="flex items-center space-x-2">
                                                    <Video size={16} className="text-green-400" />
                                                    <a
                                                        href={event.onlineMeetingUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-blue-400 hover:text-blue-300 transition-colors"
                                                    >
                                                        Join Online Meeting
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CalendarView;
