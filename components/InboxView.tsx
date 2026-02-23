import React, { useState, useEffect } from 'react';
import { Mail, Clock, Star, RefreshCw, AlertCircle, Paperclip, Download, ChevronDown, ChevronUp, FileText } from 'lucide-react';

interface Email {
    id: string;
    subject?: string;
    from_sender?: string;
    receivedDateTime?: string;
    bodyPreview?: string;
    isRead: boolean;
    hasAttachments: boolean;
}

const InboxView: React.FC = () => {
    const [emails, setEmails] = useState<Email[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [folder, setFolder] = useState('inbox');
    const [skip, setSkip] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [expandedEmailId, setExpandedEmailId] = useState<string | null>(null);
    const [attachments, setAttachments] = useState<any[]>([]);
    const [loadingAttachments, setLoadingAttachments] = useState(false);

    const fetchEmails = async (currentFolder = folder, currentSkip = 0) => {
        setLoading(true);
        setError(null);

        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/emails?top=50&folder=${currentFolder}&skip=${currentSkip}`, {
                credentials: 'include',  // Important for cookies
            });

            if (response.ok) {
                const data = await response.json();
                const newEmails = data.emails || [];

                if (currentSkip === 0) {
                    setEmails(newEmails);
                } else {
                    setEmails(prev => [...prev, ...newEmails]);
                }

                setHasMore(newEmails.length === 50);
                setSkip(currentSkip + newEmails.length);
            } else if (response.status === 401) {
                setError('Please login to view your emails');
            } else {
                setError('Failed to load emails');
            }
        } catch (err) {
            setError('Unable to connect to server');
            console.error('Error fetching emails:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmails();
    }, [folder]);

    const handleFolderChange = (newFolder: string) => {
        setFolder(newFolder);
        setSkip(0);
        setHasMore(true);
        setExpandedEmailId(null);
        setAttachments([]);
    };

    const fetchAttachments = async (emailId: string) => {
        setLoadingAttachments(true);
        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/emails/${encodeURIComponent(emailId)}/attachments`, {
                credentials: 'include',
            });
            if (response.ok) {
                const data = await response.json();
                setAttachments(data);
            }
        } catch (error) {
            console.error("Error fetching attachments:", error);
        } finally {
            setLoadingAttachments(false);
        }
    };

    const toggleEmailExpand = (emailId: string) => {
        if (expandedEmailId === emailId) {
            setExpandedEmailId(null);
            setAttachments([]);
        } else {
            setExpandedEmailId(emailId);
            fetchAttachments(emailId);
        }
    };

    const handleDownloadAttachment = async (emailId: string, attachmentId: string, name: string) => {
        try {
            const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const response = await fetch(`${backendUrl}/api/emails/${encodeURIComponent(emailId)}/attachments/${attachmentId}/content`, {
                credentials: 'include',
            });

            if (response.ok) {
                const data = await response.json();
                const content = data.contentBytes;
                const contentType = data.contentType;

                // Convert base64 to blob
                const byteCharacters = atob(content);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: contentType });

                // Create download link
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = name;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            }
        } catch (error) {
            console.error("Error downloading attachment:", error);
        }
    };

    const handleLoadMore = () => {
        if (!loading && hasMore) {
            fetchEmails(folder, skip);
        }
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 to-gray-800 relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 tech-grid opacity-10"></div>

            {/* Header */}
            <div className="relative z-10 glass-dark border-b border-white/10 px-8 py-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                        <div>
                            <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
                                <Mail className="text-blue-400" />
                                <span>{
                                    folder === 'all' ? 'All Mail' :
                                        folder === 'unread' ? 'Unread Mail' :
                                            folder === 'read' ? 'Read Mail' :
                                                folder === 'sent' ? 'Sent Items' :
                                                    folder === 'drafts' ? 'Drafts' :
                                                        folder === 'attachments' ? 'Attachments' : 'Inbox'
                                }</span>
                            </h2>
                            <p className="text-sm text-white/60 mt-1 font-mono">
                                {loading ? 'Loading...' : `${emails.length} items shown`}
                            </p>
                        </div>

                        {/* View Toggles */}
                        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10 overflow-x-auto max-w-[600px] hide-scrollbar">
                            {[
                                { id: 'all', label: 'All' },
                                { id: 'inbox', label: 'Inbox' },
                                { id: 'attachments', label: 'Attachments' },
                                { id: 'unread', label: 'Unread' },
                                { id: 'read', label: 'Read' },
                                { id: 'sent', label: 'Sent' },
                                { id: 'drafts', label: 'Drafts' }
                            ].map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => handleFolderChange(cat.id)}
                                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all whitespace-nowrap ${folder === cat.id
                                        ? 'bg-blue-500 text-white shadow-lg'
                                        : 'text-white/60 hover:text-white hover:bg-white/10'
                                        }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => fetchEmails()}
                        disabled={loading}
                        className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors flex items-center space-x-2 disabled:opacity-50"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* Email List */}
            <div className="relative z-10 flex-1 overflow-y-auto">
                {loading && emails.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <RefreshCw className="w-12 h-12 text-white/40 animate-spin mx-auto mb-4" />
                            <p className="text-white/60 font-mono">Loading your emails...</p>
                        </div>
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center glass-dark p-8 rounded-2xl border border-white/20 max-w-md">
                            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                            <p className="text-white font-semibold mb-2">{error}</p>
                            <p className="text-white/60 text-sm font-mono">
                                Make sure you're logged in with Microsoft
                            </p>
                        </div>
                    </div>
                ) : emails.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                            <Mail className="w-12 h-12 text-white/40 mx-auto mb-4" />
                            <p className="text-white/60 font-mono">No emails found</p>
                        </div>
                    </div>
                ) : (
                    <div className="p-4 space-y-2">
                        {emails.map((email) => (
                            <div
                                key={email.id}
                                className={`glass-dark rounded-xl p-4 border border-white/10 hover:bg-white/5 transition-all card-hover ${!email.isRead ? 'border-l-4 border-l-blue-400' : ''
                                    }`}
                            >
                                <div className="flex items-start space-x-4 cursor-pointer" onClick={() => toggleEmailExpand(email.id)}>
                                    <div className="flex-shrink-0 mt-1">
                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${!email.isRead ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 text-white/40'
                                            }`}>
                                            <Mail size={20} />
                                        </div>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <p className={`text-sm ${!email.isRead ? 'font-semibold text-white' : 'font-normal text-white/80'
                                                } truncate`}>
                                                {email.from_sender || 'Unknown Sender'}
                                            </p>
                                            <div className="flex items-center space-x-2 ml-2">
                                                {email.hasAttachments && <Paperclip size={14} className="text-blue-400" />}
                                                <span className="text-xs text-white/50 font-mono whitespace-nowrap">
                                                    {formatDate(email.receivedDateTime)}
                                                </span>
                                                {expandedEmailId === email.id ? <ChevronUp size={16} className="text-white/40" /> : <ChevronDown size={16} className="text-white/40" />}
                                            </div>
                                        </div>

                                        <p className={`text-sm ${!email.isRead ? 'font-medium text-white' : 'font-normal text-white/70'
                                            } mb-2 truncate`}>
                                            {email.subject || '(No subject)'}
                                        </p>

                                        <p className="text-sm text-white/50 truncate font-mono text-xs">
                                            {email.bodyPreview || ''}
                                        </p>
                                    </div>
                                </div>

                                {/* Attachments Section */}
                                {expandedEmailId === email.id && (
                                    <div className="mt-4 pl-14 border-t border-white/5 pt-4 animate-in fade-in slide-in-from-top-2">
                                        <h4 className="text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider flex items-center">
                                            <Paperclip size={12} className="mr-2" />
                                            Attachments
                                        </h4>

                                        {loadingAttachments ? (
                                            <div className="flex items-center space-x-2 text-white/40 text-sm">
                                                <RefreshCw size={14} className="animate-spin" />
                                                <span>Loading attachments...</span>
                                            </div>
                                        ) : attachments.length > 0 ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {attachments.map((att) => (
                                                    <div key={att.id} className="bg-white/5 rounded-lg p-2 flex items-center justify-between group hover:bg-white/10 transition-colors">
                                                        <div className="flex items-center space-x-3 overflow-hidden">
                                                            <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center text-blue-400">
                                                                <FileText size={16} />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-sm text-white truncate" title={att.name}>{att.name}</p>
                                                                <p className="text-xs text-white/40">{Math.round(att.size / 1024)} KB</p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleDownloadAttachment(email.id, att.id, att.name);
                                                            }}
                                                            className="p-1.5 rounded-md hover:bg-black/20 text-white/60 hover:text-white transition-colors"
                                                            title="Download"
                                                        >
                                                            <Download size={16} />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-white/40 italic">No attachments found for this email.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                        {hasMore && emails.length > 0 && (
                            <div className="pt-4 pb-8 flex justify-center">
                                <button
                                    onClick={handleLoadMore}
                                    disabled={loading}
                                    className="px-8 py-3 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-xl transition-all font-mono text-sm disabled:opacity-50"
                                >
                                    {loading ? 'Fetching...' : 'LOAD MORE DATA'}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InboxView;
