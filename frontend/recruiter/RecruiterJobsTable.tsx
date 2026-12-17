'use client';
import React, { useState } from 'react';
import {
  Briefcase,
  MapPin,
  PlusCircle,
  IndianRupee,
  Users,
  Edit3,
  Power,
  PlayCircle,
  Send,
} from 'lucide-react';
import EditJobModal from './EditJobModal';
import { formatSalaryRange } from '@/lib/constants';
import ShareJobButton from '../common/ShareJobButton';

interface RecruiterJobsTableProps {
  jobs: any[];
  onOpenCreateJob: () => void;
  isApproved: boolean;
  onJobUpdated?: () => void;
  onEditJob?: (job: any) => void;
}

// What each status looks like and what the quick action does.
// (Paused jobs used to show "Close" but the button actually re-activated them.)
const STATUS_META: Record<string, {
  label: string;
  badge: string;
  action: { label: string; next: string; tone: 'danger' | 'positive'; confirm?: string; icon: 'power' | 'play' | 'send' };
}> = {
  ACTIVE: { label: 'Active', badge: 'bg-emerald-100 text-emerald-800', action: { label: 'Close', next: 'CLOSED', tone: 'danger', icon: 'power', confirm: 'Close this job? It will stop accepting applications and disappear from the public job list.' } },
  PAUSED: { label: 'Paused', badge: 'bg-amber-100 text-amber-800', action: { label: 'Resume', next: 'ACTIVE', tone: 'positive', icon: 'play' } },
  CLOSED: { label: 'Closed', badge: 'bg-red-100 text-red-800', action: { label: 'Reopen', next: 'ACTIVE', tone: 'positive', icon: 'power' } },
  DRAFT: { label: 'Draft', badge: 'bg-slate-100 text-slate-700', action: { label: 'Publish', next: 'ACTIVE', tone: 'positive', icon: 'send', confirm: 'Publish this job? It will go live and start accepting applications.' } },
  EXPIRED: { label: 'Expired', badge: 'bg-slate-100 text-slate-600', action: { label: 'Reopen', next: 'ACTIVE', tone: 'positive', icon: 'power' } },
};
const metaFor = (status?: string) => STATUS_META[String(status || 'ACTIVE').toUpperCase()] || STATUS_META.ACTIVE;
const departmentOf = (j: any) => (j.department === 'Others' && j.customDepartment ? j.customDepartment : j.department) || 'General';

export default function RecruiterJobsTable({
  jobs,
  onOpenCreateJob,
  isApproved,
  onJobUpdated,
  onEditJob
}: RecruiterJobsTableProps) {
  const [editingJob, setEditingJob] = useState<any>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleEditClick = (job: any) => {
    if (onEditJob) {
      onEditJob(job);
    } else {
      setEditingJob(job);
    }
  };

  const handleStatusAction = async (job: any) => {
    const { action } = metaFor(job.status);
    if (action.confirm && typeof window !== 'undefined' && !window.confirm(action.confirm)) return;
    setUpdatingId(job.id);
    setActionError(null);

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/jobs/${job.id}/status`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: action.next })
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not update the job status.');
      }
      if (onJobUpdated) onJobUpdated();
    } catch (err: any) {
      setActionError(`"${job.title}": ${err?.message || 'Could not update the job status. Please try again.'}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const StatusButton = ({ job, compact }: { job: any; compact?: boolean }) => {
    const { action } = metaFor(job.status);
    const isUpdating = updatingId === job.id;
    const Icon = action.icon === 'play' ? PlayCircle : action.icon === 'send' ? Send : Power;
    return (
      <button
        type="button"
        disabled={isUpdating}
        onClick={() => handleStatusAction(job)}
        className={`${compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-2.5 py-1 text-xs'} font-bold rounded-lg transition inline-flex items-center gap-1 whitespace-nowrap cursor-pointer disabled:opacity-50 border ${
          action.tone === 'danger'
            ? 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200'
            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
        }`}
        title={`${action.label} job`}
      >
        {isUpdating ? (
          <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
        ) : (
          <Icon className="w-3 h-3" />
        )}
        <span>{action.label}</span>
      </button>
    );
  };

  const shareable = (j: any) => ({
    id: j.id,
    title: j.title,
    location: j.location,
    companyName: j.company?.companyName,
    status: j.status,
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 sm:p-6 space-y-4 sm:space-y-6 font-['Helvetica',Arial,sans-serif]">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-black text-gray-900">My Job Listings</h2>
            <span className="bg-lime-100 text-[#9eb047] text-[10px] font-black px-2 py-0.5 rounded-full border border-lime-200">
              {jobs.length} Listed
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage live openings, share them, edit job terms, track applicants &amp; open or close listings.
          </p>
        </div>

        {isApproved && (
          <button
            type="button"
            onClick={onOpenCreateJob}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-[#b2c359] hover:bg-[#9eb047] text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-xs cursor-pointer active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            <span>+ Create Opening</span>
          </button>
        )}
      </div>

      {actionError && (
        <div role="alert" className="flex items-start justify-between gap-3 text-xs text-red-800 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError(null)} className="font-bold text-red-700 hover:text-red-900">Dismiss</button>
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="text-center py-10 space-y-3 bg-gray-50/60 rounded-xl border border-dashed border-gray-200 p-6">
          <Briefcase className="w-10 h-10 text-gray-400 mx-auto" />
          <h3 className="text-sm font-bold text-gray-900">No Job Openings Created Yet</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Post your first job opening to start receiving verified candidate applications.
          </p>
          {isApproved && (
            <button
              type="button"
              onClick={onOpenCreateJob}
              className="bg-[#b2c359] hover:bg-[#9eb047] text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
            >
              + Create First Job
            </button>
          )}
        </div>
      ) : (
        <>
          {/* ======================================================== */}
          {/* 1. MOBILE CARD VIEW (Shown on Mobile screens < md)        */}
          {/* ======================================================== */}
          <div className="md:hidden space-y-3">
            {jobs.map((j) => {
              const appCount = j._count?.applications ?? j.applications?.length ?? 0;
              const salaryFormatted = formatSalaryRange(j.salaryMin, j.salaryMax, j.hideSalary);
              const meta = metaFor(j.status);
              const isClosed = String(j.status).toUpperCase() === 'CLOSED';

              return (
                <div
                  key={j.id}
                  className={`bg-white rounded-xl border p-4 shadow-2xs transition-colors space-y-3 ${
                    isClosed ? 'border-gray-200 bg-gray-50/40 opacity-80' : 'border-gray-200/90 hover:border-[#b2c359]/50'
                  }`}
                >
                  {/* Top: Title & Status Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3
                        className={`text-sm font-black leading-snug line-clamp-2 ${isClosed ? 'text-gray-500 line-through' : 'text-gray-900'}`}
                        title={j.title}
                      >
                        {j.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-gray-500 mt-1">
                        <span className="font-semibold text-gray-700 bg-gray-100 px-1.5 py-0.5 rounded">
                          {departmentOf(j)}
                        </span>
                        <span>•</span>
                        <span>Openings: <strong className="text-gray-800">{j.openings || 1}</strong></span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md shrink-0 ${meta.badge}`}>
                      {meta.label}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-gray-50">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        Location &amp; Mode
                      </span>
                      <p className="text-gray-700 font-semibold text-[11px] truncate flex items-center gap-1" title={j.location || ''}>
                        <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                        <span className="truncate">{j.location || 'India'}</span>
                      </p>
                      <p className="text-[10px] text-gray-400 font-medium">
                        {j.workMode || 'On-site'} • {j.jobType || 'Full-time'}
                      </p>
                    </div>

                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        Salary (CTC)
                      </span>
                      <p className="text-gray-900 font-mono font-bold text-[11px] truncate flex items-center gap-1">
                        <IndianRupee className="w-3 h-3 text-gray-400 shrink-0" />
                        <span>{salaryFormatted}</span>
                      </p>
                      <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {appCount} {appCount === 1 ? 'applicant' : 'applicants'}
                      </p>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-2.5 border-t border-gray-100 flex flex-wrap items-center justify-end gap-1.5">
                    <ShareJobButton job={shareable(j)} className="mr-auto" />
                    <button
                      type="button"
                      onClick={() => handleEditClick(j)}
                      className="px-2.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11px] font-bold rounded-lg transition flex items-center gap-1 cursor-pointer"
                      title="Edit Job Details"
                    >
                      <Edit3 className="w-3 h-3 text-gray-600" />
                      <span>Edit</span>
                    </button>
                    <StatusButton job={j} compact />
                  </div>
                </div>
              );
            })}
          </div>

          {/* ======================================================== */}
          {/* 2. DESKTOP TABLE VIEW (Shown on Desktop screens >= md)    */}
          {/* ======================================================== */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold border-b border-gray-200">
                <tr>
                  <th className="px-3 py-3 whitespace-nowrap">Job Title</th>
                  <th className="px-3 py-3 whitespace-nowrap">Category</th>
                  <th className="px-3 py-3 whitespace-nowrap">Location &amp; Mode</th>
                  <th className="px-3 py-3 whitespace-nowrap">Salary (CTC)</th>
                  <th className="px-3 py-3 whitespace-nowrap">Applicants</th>
                  <th className="px-3 py-3 whitespace-nowrap">Status</th>
                  <th className="px-3 py-3 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {jobs.map((j) => {
                  const appCount = j._count?.applications ?? j.applications?.length ?? 0;
                  const salaryFormatted = formatSalaryRange(j.salaryMin, j.salaryMax, j.hideSalary);
                  const meta = metaFor(j.status);
                  const isClosed = String(j.status).toUpperCase() === 'CLOSED';

                  return (
                    <tr key={j.id} className="hover:bg-gray-50/70 transition align-top">
                      <td className="px-3 py-3 min-w-[150px] max-w-[260px]">
                        <div className={`font-bold leading-snug line-clamp-2 ${isClosed ? 'text-gray-400 line-through' : 'text-gray-900'}`} title={j.title}>
                          {j.title}
                        </div>
                        <div className="text-[10px] text-gray-400 mt-0.5">Openings: {j.openings || 1}</div>
                      </td>
                      <td className="px-3 py-3 max-w-[160px]">
                        <span className="inline-block bg-gray-100 text-gray-800 font-bold px-2 py-0.5 rounded text-[10px] leading-snug">
                          {departmentOf(j)}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-gray-600 min-w-[110px] max-w-[180px]">
                        <div className="font-semibold text-gray-800 truncate" title={j.location || ''}>{j.location || 'India'}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5 whitespace-nowrap">{j.workMode || 'On-site'} • {j.jobType || 'Full-time'}</div>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold text-gray-900 whitespace-nowrap">
                        {salaryFormatted}
                      </td>
                      <td className="px-3 py-3">
                        <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full text-[11px] border border-emerald-200 inline-flex items-center gap-1 whitespace-nowrap">
                          <Users className="w-3 h-3 text-emerald-600" />
                          <span>{appCount}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${meta.badge}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <ShareJobButton iconOnly job={shareable(j)} />
                          <button
                            type="button"
                            onClick={() => handleEditClick(j)}
                            className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-lg transition inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3 text-gray-600" />
                            <span>Edit</span>
                          </button>
                          <StatusButton job={j} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Edit Job Modal */}
      {editingJob && (
        <EditJobModal
          isOpen={Boolean(editingJob)}
          onClose={() => setEditingJob(null)}
          job={editingJob}
          onJobUpdated={() => {
            if (onJobUpdated) onJobUpdated();
          }}
        />
      )}
    </div>
  );
}
