import React, { useState, useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  RefreshCw,
  Send,
  ShieldAlert,
  User,
  Filter,
  Flame,
  Check
} from 'lucide-react';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';

export function NotificationsView({ onSelectStudent }) {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recipientFilter, setRecipientFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionSuccess, setActionSuccess] = useState(null);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const data = await api.getNotifications({
        recipient_type: recipientFilter,
        channel: channelFilter,
        status: statusFilter
      });
      setNotifications(data || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [recipientFilter, channelFilter, statusFilter]);

  const handleMarkActioned = async (id) => {
    try {
      await api.actionNotification(id, 'Actioned');
      setActionSuccess(`Notification #${id} marked as actioned.`);
      setTimeout(() => setActionSuccess(null), 3000);
      fetchNotifications();
    } catch (err) {
      console.error('Error actioning notification:', err);
    }
  };

  const handleResend = async (notif) => {
    try {
      await api.dispatchNotification({
        student_id: notif.student_id,
        recipient_type: notif.recipient_type,
        channel: notif.channel,
        recipient_contact: notif.recipient_contact,
        subject: `[RESEND] ${notif.subject}`,
        message: notif.message
      });
      setActionSuccess(`Resent alert to ${notif.recipient_contact}`);
      setTimeout(() => setActionSuccess(null), 3000);
      fetchNotifications();
    } catch (err) {
      console.error('Error resending alert:', err);
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">
            Early-Warning Alerts & Dispatch Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Automated alerts dispatched to mentors and guardians when students enter High or Critical risk tiers.
          </p>
        </div>

        <button
          onClick={fetchNotifications}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs self-start md:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Alerts</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900 text-xs flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold">
          <Filter className="w-3.5 h-3.5" />
          <span>Filters:</span>
        </div>

        {/* Recipient Filter */}
        <select
          value={recipientFilter}
          onChange={(e) => setRecipientFilter(e.target.value)}
          className="py-1.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
        >
          <option value="all">All Recipients (Mentors & Guardians)</option>
          <option value="Mentor">Mentors Only</option>
          <option value="Guardian">Guardians / Parents Only</option>
        </select>

        {/* Channel Filter */}
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="py-1.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
        >
          <option value="all">All Channels (Email / SMS)</option>
          <option value="Email">Email Dispatch</option>
          <option value="SMS">SMS Dispatch</option>
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="py-1.5 px-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="Delivered">Delivered (Pending Action)</option>
          <option value="Actioned">Actioned by Mentor</option>
        </select>
      </div>

      {/* Notification Stream */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="p-12 text-center text-slate-500 space-y-2">
            <div className="w-8 h-8 mx-auto rounded-full border-3 border-teal-500 border-t-transparent animate-spin" />
            <p className="text-xs">Loading alert dispatch register...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500" />
            <p className="font-semibold text-sm">No notifications match the filter.</p>
            <p className="text-xs text-slate-400">All alerts have been processed or none match criteria.</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div
              key={notif.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl border ${
                    notif.recipient_type === 'Mentor'
                      ? 'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800'
                      : 'bg-teal-50 text-teal-600 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800'
                  }`}>
                    {notif.channel === 'Email' ? <Mail className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {notif.recipient_type} Notification ({notif.recipient_contact})
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                        notif.status === 'Actioned'
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      }`}>
                        {notif.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Student: <button onClick={() => onSelectStudent(notif.student_id)} className="font-bold text-slate-800 dark:text-slate-200 hover:text-teal-600 hover:underline">{notif.student_name}</button> ({notif.student_id} • {notif.branch})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <RiskBadge tier={notif.final_tier} score={notif.final_score} size="sm" />
                  <span className="text-[11px] text-slate-400 font-mono">{notif.sent_at}</span>
                </div>
              </div>

              {/* Message Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <p className="font-bold text-slate-900 dark:text-white">
                  Subject: {notif.subject}
                </p>
                <p className="whitespace-pre-line text-slate-600 dark:text-slate-400">
                  {notif.message}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => onSelectStudent(notif.student_id)}
                  className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  View Student 360° Profile →
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleResend(notif)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    <span>Resend Alert</span>
                  </button>

                  {notif.status !== 'Actioned' && (
                    <button
                      onClick={() => handleMarkActioned(notif.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Check className="w-3 h-3" />
                      <span>Mark Actioned</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
