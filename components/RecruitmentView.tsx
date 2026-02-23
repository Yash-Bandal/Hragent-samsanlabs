import React, { useState, useEffect } from 'react';
import { FileText, User, Briefcase, Download, RefreshCw, AlertCircle, Search, Filter, Trash2, Mail } from 'lucide-react';

interface RecruitmentEntry {
    id: string;
    email_id: string;
    subject: string;
    sender: string;
    filename: string;
    category: 'cv' | 'jd';
    download_date: string;
    file_path: string;
}

const RecruitmentView: React.FC = () => {
    const [entries, setEntries] = useState<RecruitmentEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'cv' | 'jd'>('all');

    const fetchRecruitmentData = async () => {
        setLoading(true);
        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/recruitment/emails`, {
                credentials: 'include',
            });
            if (response.ok) {
                const data = await response.json();
                setEntries(data);
            } else {
                setError('Failed to load recruitment data');
            }
        } catch (err) {
            setError('Unable to connect to server');
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        setSyncing(true);
        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/recruitment/sync`, {
                method: 'POST',
                credentials: 'include',
            });
            if (response.ok) {
                await fetchRecruitmentData();
            } else {
                alert('Sync failed. Please check if you are logged in.');
            }
        } catch (err) {
            console.error('Sync error:', err);
        } finally {
            setSyncing(false);
        }
    };

    useEffect(() => {
        fetchRecruitmentData();
    }, []);

    // Grouping Logic - By Email ID (keeps CVs and JDs separate)
    const groupedEntries = entries.reduce((acc: any, entry) => {
        if (!acc[entry.email_id]) {
            acc[entry.email_id] = {
                email_id: entry.email_id,
                sender: entry.sender,
                subject: entry.subject,
                category: entry.category,
                download_date: entry.download_date,
                attachments: []
            };
        }
        acc[entry.email_id].attachments.push({
            id: entry.id.split('_').pop(),
            full_id: entry.id,
            filename: entry.filename,
            category: entry.category
        });
        return acc;
    }, {});

    const groupedArray = Object.values(groupedEntries) as any[];

    const filteredEntries = groupedArray.filter(entry => {
        if (filter === 'all') return true;
        return entry.attachments.some((att: any) => att.category === filter);
    });

    const handleDownload = async (emailId: string, attachmentId: string, filename: string) => {
        try {
            // Re-use logic from InboxView for download
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const dlResponse = await fetch(`${backendUrl}/api/emails/${encodeURIComponent(emailId)}/attachments/${attachmentId}/content`, {
                credentials: 'include',
            });

            if (dlResponse.ok) {
                const data = await dlResponse.json();
                const blob = new Blob([new Uint8Array(atob(data.contentBytes).split("").map(c => c.charCodeAt(0)))], { type: data.contentType });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            }
        } catch (error) {
            console.error("Error downloading attachment:", error);
        }
    };

    const handleDelete = async (entryId: string) => {
        if (!confirm('Are you sure you want to delete this file?')) return;

        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/recruitment/entries/${encodeURIComponent(entryId)}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (response.ok) {
                await fetchRecruitmentData();
            } else {
                alert('Failed to delete entry');
            }
        } catch (err) {
            console.error('Delete error:', err);
        }
    };

    const handleResendEmail = async (entryId: string) => {
        try {
            setSyncing(true);
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/recruitment/entries/${encodeURIComponent(entryId)}/resend-email`, {
                method: 'POST',
                credentials: 'include',
            });
            if (response.ok) {
                alert('Email notification re-sent successfully!');
            } else {
                alert('Failed to resend email. Ensure you are logged in.');
            }
        } catch (err) {
            console.error('Resend error:', err);
        } finally {
            setSyncing(false);
        }
    };

    const handleDeleteGroup = async (emailId: string) => {
        if (!confirm('Are you sure you want to delete this entire recruitment record and all its files?')) return;

        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/recruitment/groups/${encodeURIComponent(emailId)}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (response.ok) {
                await fetchRecruitmentData();
            } else {
                alert('Failed to delete recruitment group');
            }
        } catch (err) {
            console.error('Group delete error:', err);
        }
    };

    const handleClearAll = async () => {
        if (!confirm('CRITICAL: This will permanently delete ALL recruitment history and files. Are you sure?')) return;

        try {
            setSyncing(true);
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/recruitment/all`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (response.ok) {
                await fetchRecruitmentData();
                alert('All recruitment history cleared.');
            } else {
                alert('Failed to clear recruitment history');
            }
        } catch (err) {
            console.error('Clear all error:', err);
        } finally {
            setSyncing(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 to-gray-800 relative overflow-hidden">
            <div className="absolute inset-0 tech-grid opacity-10"></div>

            <div className="relative z-10 glass-dark border-b border-white/10 px-8 py-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
                            <Briefcase className="text-purple-400" />
                            <span>Recruitment & Hiring</span>
                        </h2>
                        <p className="text-sm text-white/60 mt-1 font-mono">
                            Categorized Candidates and Job Scopes
                        </p>
                    </div>

                    <div className="flex items-center space-x-4">
                        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10">
                            {[
                                { id: 'all', label: 'All Files' },
                                { id: 'cv', label: 'CVs' },
                                { id: 'jd', label: 'JDs' }
                            ].map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => setFilter(opt.id as any)}
                                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${filter === opt.id
                                        ? 'bg-purple-500 text-white'
                                        : 'text-white/60 hover:text-white'
                                        }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleSync}
                            disabled={syncing}
                            className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 rounded-lg transition-colors flex items-center space-x-2"
                        >
                            <RefreshCw size={18} className={syncing ? 'animate-spin' : ''} />
                            <span>Sync Now</span>
                        </button>

                        <button
                            onClick={handleClearAll}
                            disabled={syncing}
                            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30 rounded-lg transition-colors flex items-center space-x-2"
                        >
                            <Trash2 size={18} />
                            <span>Clear All</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="relative z-10 flex-1 overflow-y-auto p-8">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
                    </div>
                ) : filteredEntries.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-white/40">
                        <Search size={48} className="mb-4 opacity-20" />
                        <p className="font-mono text-lg text-center">
                            No recruitment files found yet.<br />
                            Try syncing or sending an email with "CV" or "JD" in the subject.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                        {filteredEntries.map((entry) => (
                            <div key={entry.email_id} className="glass-dark rounded-2xl border border-white/10 p-6 card-hover group h-fit">
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${entry.category === 'cv' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                                        }`}>
                                        {entry.category === 'cv' ? <User size={24} /> : <FileText size={24} />}
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <button
                                            onClick={() => handleResendEmail(entry.attachments[0].full_id)}
                                            className="p-2 hover:bg-blue-500/20 text-white/60 hover:text-blue-400 rounded-lg transition-colors group/btn"
                                            title="Resend Match Result Email"
                                        >
                                            <Mail size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteGroup(entry.email_id)}
                                            className="p-2 hover:bg-red-500/20 text-white/60 hover:text-red-400 rounded-lg transition-colors"
                                            title="Delete Entire Record"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider ${entry.category === 'cv' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'
                                            }`}>
                                            {entry.category === 'cv' ? 'Profile / CV' : 'Job Description'}
                                        </span>
                                    </div>
                                </div>

                                <h3 className="text-white font-semibold mb-1 truncate" title={entry.subject}>
                                    {entry.subject}
                                </h3>
                                <p className="text-white/50 text-xs mb-4 truncate italic">
                                    From: {entry.sender}
                                </p>

                                <div className="space-y-3 mb-4">
                                    <h4 className="text-[10px] text-white/30 font-bold uppercase tracking-widest">
                                        Attachments ({entry.attachments.length})
                                    </h4>
                                    <div className="grid grid-cols-1 gap-2">
                                        {entry.attachments.map((att: any) => (
                                            <div key={att.id} className="bg-white/5 rounded-lg p-3 flex items-center justify-between hover:bg-white/10 transition-all border border-white/5">
                                                <div className="flex items-center space-x-3 overflow-hidden">
                                                    <FileText size={14} className="text-purple-400 flex-shrink-0" />
                                                    <span className="text-xs text-white truncate" title={att.filename}>
                                                        {att.filename}
                                                    </span>
                                                </div>
                                                <div className="flex items-center space-x-1">
                                                    <button
                                                        onClick={() => handleDownload(entry.email_id, att.id, att.filename)}
                                                        className="p-1.5 hover:bg-purple-500/20 text-white/60 hover:text-purple-400 rounded-md transition-colors"
                                                        title="Download"
                                                    >
                                                        <Download size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(att.full_id)}
                                                        className="p-1.5 hover:bg-red-500/20 text-white/60 hover:text-red-400 rounded-md transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-[10px] text-white/30 font-mono mt-6 pt-4 border-t border-white/5">
                                    <span>PROCESSED ON:</span>
                                    <span>{new Date(entry.download_date).toLocaleDateString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecruitmentView;
