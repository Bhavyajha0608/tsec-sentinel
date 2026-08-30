import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bell, 
  Send, 
  RefreshCw, 
  CheckCircle, 
  UserCheck, 
  Phone, 
  Mail, 
  Sparkles, 
  Filter, 
  Search,
  ExternalLink,
  Languages
} from 'lucide-react';
import { api } from '../services/api';
import { RiskBadge } from '../components/common/RiskBadge';
import { EmptyState } from '../components/common/EmptyState';
import { formatDateTime } from '../utils/formatters';

export function NotificationsPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [recipientFilter, setRecipientFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [languageView, setLanguageView] = useState('en'); // 'en' or 'hi'

  const [resendingId, setResendingId] = useState(null);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await api.getNotifications({
        recipient_type: recipientFilter,
        channel: channelFilter,
        status: statusFilter
      });
      setNotifications(data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [recipientFilter, channelFilter, statusFilter]);

  const handleMarkActioned = async (id) => {
    try {
      await api.markNotificationActioned(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, status: 'Actioned' } : n));
    } catch (err) {
      alert('Failed to update: ' + err.message);
    }
  };

  const handleResend = async (notificationId) => {
    setResendingId(notificationId);
    try {
      const res = await api.resendNotification(notificationId);
      alert(res.message);
      await fetchNotifications();
    } catch (err) {
      alert('Resend failed: ' + err.message);
    } finally {
      setResendingId(null);
    }
  };

  const filtered = notifications.filter(n => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      (n.student_name && n.student_name.toLowerCase().includes(term)) ||
      (n.student_id && n.student_id.toLowerCase().includes(term)) ||
      (n.recipient_contact && n.recipient_contact.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-semibold mb-1">
            <Bell className="w-3.5 h-3.5" />
            <span>Automated Support Alert Dispatcher</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Notification & Outbox Center
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Real-time feed of automated and manual alerts dispatched to academic mentors and guardians
          </p>
        </div>

        {/* Language Preview Switch */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs self-start sm:self-auto">
          <span className="px-2 text-slate-500 flex items-center font-medium">
            <Languages className="w-3.5 h-3.5 mr-1" /> Template:
          </span>
          <button
            onClick={() => setLanguageView('en')}
            className={`px-3 py-1 rounded-lg font-bold transition-all ${
              languageView === 'en'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLanguageView('hi')}
            className={`px-3 py-1 rounded-lg font-bold transition-all ${
              languageView === 'hi'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            हिन्दी (Hindi)
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, roll no, phone..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 dark:text-white focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Recipient Filter */}
          <div>
            <select
              value={recipientFilter}
              onChange={(e) => setRecipientFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 dark:text-white focus:outline-none focus:border-teal-500"
            >
              <option value="all">All Recipients (Mentors & Guardians)</option>
              <option value="Guardian">Parents / Guardians Only</option>
              <option value="Mentor">Academic Mentors Only</option>
            </select>
          </div>

          {/* Channel Filter */}
          <div>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 dark:text-white focus:outline-none focus:border-teal-500"
            >
              <option value="all">All Channels (SMS & Email)</option>
              <option value="SMS">SMS Dispatch</option>
              <option value="Email">Email Dispatch</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 dark:text-white focus:outline-none focus:border-teal-500"
            >
              <option value="all">All Delivery States</option>
              <option value="Delivered">Delivered</option>
              <option value="Actioned">Actioned / Counsellor Engaged</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span>Showing <strong>{filtered.length}</strong> logged dispatch records</span>
          <button
            onClick={fetchNotifications}
            className="text-tsec-teal hover:underline flex items-center space-x-1 font-semibold"
          >
            <RefreshCw className="w-3 h-3 mr-1" /> Refresh Feed
          </button>
        </div>
      </div>

      {/* Notifications Feed */}
      {loading ? (
        <div className="py-20 text-center space-y-2">
          <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs text-slate-500">Loading alert records...</p>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No notification records found"
          message="Alerts dispatch automatically when students cross into High or Critical risk tiers."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border transition-all ${
                n.status === 'Actioned'
                  ? 'border-slate-200/70 dark:border-slate-800 opacity-80'
                  : 'border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    n.recipient_type === 'Guardian'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                  }`}>
                    {n.recipient_type} • {n.channel}
                  </span>

                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {n.current_student_name || n.student_name}
                  </span>

                  <span className="text-xs text-slate-400 font-mono">
                    ({n.student_id})
                  </span>

                  {n.final_tier && (
                    <RiskBadge tier={n.final_tier} score={n.final_score} size="sm" />
                  )}
                </div>

                <div className="flex items-center space-x-3 text-xs text-slate-400">
                  <span>{formatDateTime(n.sent_at)}</span>
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${
                    n.status === 'Actioned'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                  }`}>
                    {n.status}
                  </span>
                </div>
              </div>

              {/* Message Payload Box */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                {languageView === 'hi' && n.message_hi ? n.message_hi : n.message}
              </div>

              {/* Destination & Action Footer */}
              <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
                <div className="flex items-center space-x-2 truncate">
                  {n.channel === 'SMS' ? <Phone className="w-3.5 h-3.5 text-teal-500" /> : <Mail className="w-3.5 h-3.5 text-teal-500" />}
                  <span>Dispatched to: <strong>{n.recipient_contact}</strong></span>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-auto">
                  <button
                    onClick={() => handleResend(n.id)}
                    disabled={resendingId === n.id}
                    className="flex items-center space-x-1 px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    <RefreshCw className={`w-3 h-3 ${resendingId === n.id ? 'animate-spin' : ''}`} />
                    <span>Resend</span>
                  </button>

                  {n.status !== 'Actioned' && (
                    <button
                      onClick={() => handleMarkActioned(n.id)}
                      className="flex items-center space-x-1 px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 transition-colors"
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>Mark Actioned</span>
                    </button>
                  )}

                  <button
                    onClick={() => navigate(`/students/${n.student_id}`)}
                    className="flex items-center space-x-1 px-3 py-1 text-xs font-semibold rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300 transition-colors"
                  >
                    <span>View Profile</span>
                    <ExternalLink className="w-3 h-3 ml-0.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
