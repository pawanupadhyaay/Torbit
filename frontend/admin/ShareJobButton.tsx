'use client';
/**
 * "Share" for a job, used in the admin and recruiter job listings.
 * Opens a small window with the job's public link (the indexable job page) and
 * options: phone share sheet, WhatsApp, LinkedIn, Telegram, Email, copy link, open page.
 * Only live jobs (ACTIVE at an approved company) can be shared; others show why not.
 *
 * Lives in frontend/admin/ so the separate admin app (which only installs its own
 * packages on Vercel) can resolve react/lucide-react; the main site imports it too.
 */
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Share2, X, Copy, Check, ExternalLink, Mail } from 'lucide-react';
import { jobPath } from '../lib/seo';

export interface ShareableJob {
  id: string;
  title: string;
  location?: string | null;
  companyName?: string | null;
  /** Raw job status (ACTIVE, PAUSED, CLOSED, DRAFT, EXPIRED) or the admin list's label. */
  status?: string | null;
  companyStatus?: string | null;
}

const PUBLIC_SITE = (process.env.NEXT_PUBLIC_JOBS_SITE_URL || 'https://jobs.torbbitrealty.com').replace(/\/$/, '');

/** Public job page URL. On the jobs site itself use the current address; from the admin app use the public site. */
export function publicJobUrl(job: Pick<ShareableJob, 'id' | 'title' | 'location'>): string {
  const path = jobPath({ id: job.id, title: job.title, location: job.location || '' });
  if (typeof window !== 'undefined' && !/admin/i.test(window.location.hostname)) {
    return `${window.location.origin}${path}`;
  }
  return `${PUBLIC_SITE}${path}`;
}

/** Why a job can't be shared, or null if it can. */
export function shareBlockedReason(job: ShareableJob): string | null {
  const s = String(job.status || 'ACTIVE').toUpperCase();
  if (job.companyStatus && String(job.companyStatus).toUpperCase() !== 'APPROVED') return 'The company is not approved, so this job is not public.';
  if (s === 'ACTIVE') return null;
  if (s === 'PAUSED') return 'This job is paused. Resume it to share.';
  if (s === 'DRAFT') return 'This job is a draft. Publish it to share.';
  if (s.startsWith('BLOCKED')) return 'The company is blocked, so this job is not public.';
  return 'This job is closed and no longer accepting applications.';
}

export default function ShareJobButton({ job, size = 'sm', className = '', label = 'Share', iconOnly = false }: {
  job: ShareableJob;
  size?: 'sm' | 'md';
  className?: string;
  label?: string;
  /** Compact icon button (for dense tables); the label stays available to screen readers. */
  iconOnly?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const blocked = shareBlockedReason(job);
  const url = publicJobUrl(job);
  const company = job.companyName || 'a verified real estate employer';
  const place = String(job.location || '').split(',').pop()?.trim();
  const message = `Job opening: ${job.title} at ${company}${place ? ` (${place})` : ''}. Apply on Torbit Jobs:`;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const t = document.createElement('textarea');
      t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(t);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    try { await (navigator as any).share({ title: job.title, text: message, url }); } catch {}
  };
  const canNativeShare = mounted && typeof navigator !== 'undefined' && typeof (navigator as any).share === 'function';
  const openWin = (href: string) => window.open(href, '_blank', 'noopener,noreferrer');

  const btnBase = iconOnly
    ? 'p-1.5 text-xs rounded-lg'
    : size === 'md'
    ? 'px-3.5 py-2 text-xs rounded-xl'
    : 'px-2.5 py-1 text-xs rounded-lg';

  const options: { key: string; label: string; onClick: () => void; color: string }[] = [
    { key: 'wa', label: 'WhatsApp', color: 'bg-[#25D366] hover:bg-[#1ebe5b] text-white', onClick: () => openWin(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${message} ${url}`)}`) },
    { key: 'li', label: 'LinkedIn', color: 'bg-[#0A66C2] hover:bg-[#0957a6] text-white', onClick: () => openWin(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`) },
    { key: 'tg', label: 'Telegram', color: 'bg-[#229ED9] hover:bg-[#1c8cc0] text-white', onClick: () => openWin(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(message)}`) },
  ];

  return (
    <>
      <button
        type="button"
        onClick={() => !blocked && setOpen(true)}
        disabled={!!blocked}
        title={blocked || 'Share this job'}
        aria-label={blocked ? `Share unavailable: ${blocked}` : `Share ${job.title}`}
        className={`${btnBase} inline-flex items-center justify-center gap-1 font-bold whitespace-nowrap transition border ${
          blocked
            ? 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
            : 'bg-white text-slate-800 border-slate-300 hover:bg-[#f3f7dc] hover:border-[#b2c359] cursor-pointer shadow-2xs'
        } ${className}`}
      >
        <Share2 className="w-3.5 h-3.5 shrink-0" />
        <span className={iconOnly ? 'sr-only' : ''}>{label}</span>
      </button>

      {open && mounted && createPortal(
        <div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4" role="dialog" aria-modal="true" aria-label="Share this job" onClick={() => setOpen(false)}>
          <div className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-black text-slate-900">Share this job</h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{job.title} · {company}</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700"
                aria-label="Job link"
              />
              <button
                type="button"
                onClick={copy}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-[#b2c359] hover:bg-[#9eb047] text-slate-900 inline-flex items-center gap-1 whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
            </div>

            {canNativeShare && (
              <button type="button" onClick={nativeShare} className="w-full px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-black text-white inline-flex items-center justify-center gap-1.5">
                <Share2 className="w-3.5 h-3.5" /> Share via apps on this device
              </button>
            )}

            <div className="grid grid-cols-3 gap-2">
              {options.map((o) => (
                <button key={o.key} type="button" onClick={o.onClick} className={`px-2 py-2.5 rounded-xl text-xs font-bold transition ${o.color}`}>
                  {o.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
              <a
                href={`mailto:?subject=${encodeURIComponent(`Job opening: ${job.title}`)}&body=${encodeURIComponent(`${message}\n${url}`)}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </a>
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#4d5a12] hover:underline">
                Open job page <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
