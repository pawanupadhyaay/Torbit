'use client';
/**
 * Admin activity log: who approved, rejected, blocked, edited or deleted what, and when.
 * Reads GET /api/admin/audit-log (admin login required). Shown in the Settings tab.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { History, RefreshCw } from 'lucide-react';

interface Entry {
  id: string;
  createdAt: string;
  adminEmail: string;
  targetType: string;
  targetId: string;
  action: string;
  reason?: string | null;
}

const LABELS: Record<string, string> = {
  COMPANY_APPROVED: 'Approved company',
  COMPANY_REJECTED: 'Rejected company',
  COMPANY_INFO_REQUESTED: 'Requested info from company',
  COMPANY_BLOCKED: 'Blocked company',
  COMPANY_UNBLOCKED: 'Unblocked company',
  COMPANY_EDITED: 'Edited company',
  SEEKER_BLOCKED: 'Blocked candidate',
  SEEKER_UNBLOCKED: 'Unblocked candidate',
  JOB_DELETED: 'Deleted job',
  JOB_EDITED: 'Edited job',
  JOB_FEATURED: 'Featured job',
  JOB_UNFEATURED: 'Removed job from featured',
  JOB_FLAGGED: 'Flagged job for review',
  JOB_UNFLAGGED: 'Cleared job flag',
  SPECIAL_JOB_POSTED: 'Posted special job',
  CATEGORY_ADDED: 'Added category',
  CATEGORY_DELETED: 'Deleted category',
  SETTINGS_UPDATED: 'Changed settings',
};

const describe = (action: string) => {
  if (LABELS[action]) return LABELS[action];
  const m = action.match(/^(COMPANY_STATUS|JOB_STATUS|APPLICATION)_(.+)$/);
  if (m) {
    const what = m[1] === 'COMPANY_STATUS' ? 'Company' : m[1] === 'JOB_STATUS' ? 'Job' : 'Application';
    return `${what} → ${m[2].replace(/_/g, ' ').toLowerCase()}`;
  }
  return action.replace(/_/g, ' ').toLowerCase();
};

export default function AdminActivityLog() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '') : '/api';
      const res = await fetch(`${apiBase}/admin/audit-log?limit=50`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not load the activity log.');
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch (e: any) {
      setError(e.message || 'Could not load the activity log.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-bold text-slate-900">Admin activity log</h2>
          <span className="text-[11px] text-slate-400">last 50 actions</span>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 px-2 py-1 rounded-md hover:bg-slate-100"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : loading && !entries.length ? (
        <p className="text-xs text-slate-500">Loading…</p>
      ) : !entries.length ? (
        <p className="text-xs text-slate-500">No admin actions recorded yet. Approvals, rejections, blocks, edits and deletions will appear here.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-3 font-semibold">When</th>
                <th className="py-2 pr-3 font-semibold">Admin</th>
                <th className="py-2 pr-3 font-semibold">Action</th>
                <th className="py-2 pr-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b border-slate-100 align-top">
                  <td className="py-2 pr-3 whitespace-nowrap text-slate-500">
                    {new Date(e.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-2 pr-3 text-slate-700">{e.adminEmail || '—'}</td>
                  <td className="py-2 pr-3 font-semibold text-slate-900">{describe(e.action)}</td>
                  <td className="py-2 pr-3 text-slate-500 break-all">
                    {e.reason ? <span className="text-slate-700">{e.reason}</span> : null}
                    <span className="block text-[10px] text-slate-400">{e.targetType.toLowerCase()} · {e.targetId}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
