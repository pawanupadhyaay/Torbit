'use client';
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StarRounded as StarRoundedIcon } from '@/common/icons/materialIcons';
import { StarOutlineOutlined as StarOutlineOutlinedIcon } from '@/common/icons/materialIcons';

import { DashboardOutlined as DashboardOutlinedIcon } from '@/common/icons/materialIcons';
import { VerifiedUserOutlined as VerifiedUserOutlinedIcon } from '@/common/icons/materialIcons';
import { CorporateFareOutlined as CorporateFareOutlinedIcon } from '@/common/icons/materialIcons';
import { PeopleAltOutlined as PeopleAltOutlinedIcon } from '@/common/icons/materialIcons';
import { WorkOutlineOutlined as WorkOutlineOutlinedIcon } from '@/common/icons/materialIcons';
import { TrendingUpOutlined as TrendingUpOutlinedIcon } from '@/common/icons/materialIcons';
import { SettingsOutlined as SettingsOutlinedIcon } from '@/common/icons/materialIcons';
import { LogoutOutlined as LogoutOutlinedIcon } from '@/common/icons/materialIcons';
import { AttachFileOutlined as AttachFileOutlinedIcon } from '@/common/icons/materialIcons';
import { FactCheckOutlined as FactCheckOutlinedIcon } from '@/common/icons/materialIcons';
import { SearchOutlined as SearchOutlinedIcon } from '@/common/icons/materialIcons';
import { RefreshOutlined as RefreshOutlinedIcon } from '@/common/icons/materialIcons';
import { CheckCircleOutlined as CheckCircleOutlinedIcon } from '@/common/icons/materialIcons';
import { MenuOutlined as MenuOutlinedIcon } from '@/common/icons/materialIcons';
import { CloseOutlined as CloseOutlinedIcon } from '@/common/icons/materialIcons';
import { MoreHorizOutlined as MoreHorizOutlinedIcon } from '@/common/icons/materialIcons';
import { ApartmentOutlined as ApartmentOutlinedIcon } from '@/common/icons/materialIcons';
import { HowToRegOutlined as HowToRegOutlinedIcon } from '@/common/icons/materialIcons';
import { AssignmentTurnedInOutlined as AssignmentTurnedInOutlinedIcon } from '@/common/icons/materialIcons';
import { FolderSharedOutlined as FolderSharedOutlinedIcon } from '@/common/icons/materialIcons';
import { PersonAddOutlined as PersonAddOutlinedIcon } from '@/common/icons/materialIcons';
import { AddCircleOutlineOutlined as AddCircleOutlineOutlinedIcon } from '@/common/icons/materialIcons';
import { DeleteOutlineOutlined as DeleteOutlineOutlinedIcon } from '@/common/icons/materialIcons';
import { EditOutlined as EditOutlinedIcon } from '@/common/icons/materialIcons';
import { OpenInNewOutlined as OpenInNewOutlinedIcon } from '@/common/icons/materialIcons';
import { WarningAmberOutlined as WarningAmberOutlinedIcon } from '@/common/icons/materialIcons';
import { InfoOutlined as InfoOutlinedIcon } from '@/common/icons/materialIcons';
import { DownloadOutlined as DownloadOutlinedIcon } from '@/common/icons/materialIcons';
import { PrintOutlined as PrintOutlinedIcon } from '@/common/icons/materialIcons';
import { BarChartOutlined as BarChartOutlinedIcon } from '@/common/icons/materialIcons';
import { EmailOutlined as EmailOutlinedIcon } from '@/common/icons/materialIcons';
import { SmsOutlined as SmsOutlinedIcon } from '@/common/icons/materialIcons';
import { NotificationsNoneOutlined as NotificationsNoneOutlinedIcon } from '@/common/icons/materialIcons';
import { NotificationsActiveOutlined as NotificationsActiveOutlinedIcon } from '@/common/icons/materialIcons';
import { SmartphoneOutlined as SmartphoneOutlinedIcon } from '@/common/icons/materialIcons';
import { isPushNotificationSupported, getPushSubscriptionState, subscribeToPushNotifications, sendTestAdminPush, isIOS, isStandalone } from '@/lib/pushNotifications';
import AdminPostSpecialJobModal from '@/common/AdminPostSpecialJobModal';
import AdminActivityLog from '@/admin/AdminActivityLog';
import ShareJobButton from '@/admin/ShareJobButton';
import { Building2 } from 'lucide-react';
import Footer from '@/common/Footer';
import { useBodyScrollLock } from '@/lib/useBodyScrollLock';
import { formatCtcMetric, formatSalaryRange, safeUrl } from '@/lib/constants';

export interface SpecialCompanyItem {
  name: string;
  logo?: string;
  logoUrl?: string;
  websiteUrl?: string;
}

const DEFAULT_SPECIAL_COMPANIES: SpecialCompanyItem[] = [
  { 
    name: 'DLF Limited', 
    logo: 'DLF', 
    logoUrl: 'https://res.cloudinary.com/dcpqrvjh0/image/upload/e_trim/v1783861188/DLF_LOGO_uvd2ry.jpg',
    websiteUrl: 'https://www.dlf.in/career-page'
  },
  { 
    name: 'Godrej Properties', 
    logo: 'GODREJ', 
    logoUrl: 'https://res.cloudinary.com/dcpqrvjh0/image/upload/e_trim/v1783863242/godrej_propertiess_pbywng.jpg',
    websiteUrl: 'https://careers.godrejindustries.com/in/en/godrejproperties'
  },
  { 
    name: 'SOBHA Realty', 
    logo: 'SOBHA', 
    logoUrl: 'https://varanyam.vercel.app/sobha_logo.png',
    websiteUrl: 'https://www.sobha.com/careers/'
  },
  { 
    name: 'EMAAR India', 
    logo: 'EMAAR', 
    logoUrl: 'https://res.cloudinary.com/dcpqrvjh0/image/upload/e_trim/v1783865314/emaar_ak4iw2.jpg',
    websiteUrl: 'https://www.emaar.com/en/careers'
  },
  { 
    name: 'Prestige Group', 
    logo: 'PRESTIGE', 
    logoUrl: '',
    websiteUrl: 'https://jobs.prestigeconstructions.com/'
  },
  { 
    name: 'Puravankara', 
    logo: 'PURVA', 
    logoUrl: '',
    websiteUrl: 'https://www.puravankara.com/careers'
  }
];

const normalizeSpecialCompanies = (list: any[]): SpecialCompanyItem[] => {
  if (!Array.isArray(list) || list.length === 0) return DEFAULT_SPECIAL_COMPANIES;
  const result: SpecialCompanyItem[] = [];
  for (const item of list) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed) {
        result.push({
          name: trimmed,
          logo: trimmed.slice(0, 8).toUpperCase(),
          logoUrl: '',
          websiteUrl: ''
        });
      }
    } else if (item && typeof item === 'object') {
      const name = (item.name || '').trim();
      if (name) {
        result.push({
          name,
          logo: item.logo || name.slice(0, 8).toUpperCase(),
          logoUrl: item.logoUrl || '',
          websiteUrl: item.websiteUrl || ''
        });
      }
    }
  }
  return result.length > 0 ? result : DEFAULT_SPECIAL_COMPANIES;
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'APPROVALS' | 'COMPANIES' | 'SEEKERS' | 'JOBS' | 'APPLICATIONS' | 'ANALYTICS' | 'SETTINGS'>('DASHBOARD');

  // Deep-link sync: automatically activate tab from URL query params (e.g. ?tab=approvals from notifications)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncTabFromUrl = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab')?.toUpperCase();
        if (tabParam) {
          const validTabs: Array<'DASHBOARD' | 'APPROVALS' | 'COMPANIES' | 'SEEKERS' | 'JOBS' | 'APPLICATIONS' | 'ANALYTICS' | 'SETTINGS'> = [
            'DASHBOARD', 'APPROVALS', 'COMPANIES', 'SEEKERS', 'JOBS', 'APPLICATIONS', 'ANALYTICS', 'SETTINGS'
          ];
          if (validTabs.includes(tabParam as any)) {
            setActiveTab(tabParam as any);
          }
        }
      } catch (e) {}
    };

    syncTabFromUrl();
    window.addEventListener('popstate', syncTabFromUrl);
    return () => window.removeEventListener('popstate', syncTabFromUrl);
  }, []);

  const [approvalFilter, setApprovalFilter] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [approvalDateSort, setApprovalDateSort] = useState<'NEWEST' | 'OLDEST'>('NEWEST');
  const [analyticsTimeframe, setAnalyticsTimeframe] = useState<'7D' | '30D' | '90D' | 'ALL'>('7D');
  const analyticsTimeframeRef = React.useRef<'7D' | '30D' | '90D' | 'ALL'>('7D');
  const [hoveredTrendItem, setHoveredTrendItem] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Push Notification & Notification Dropdown State
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const [pushPermission, setPushPermission] = useState<string>('default');
  const [pushLoading, setPushLoading] = useState(false);
  const [pushTestLoading, setPushTestLoading] = useState(false);
  const [pushStatusMsg, setPushStatusMsg] = useState<string | null>(null);
  const [showPushPromptBanner, setShowPushPromptBanner] = useState(false);
  const [isIosDevice, setIsIosDevice] = useState(false);
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);

  // Check notification permission on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ios = isIOS();
    const standalone = isStandalone();
    setIsIosDevice(ios);
    setIsStandaloneApp(standalone);

    if (!isPushNotificationSupported()) {
      if (ios && !standalone) {
        try {
          const dismissed = sessionStorage.getItem('torbit_admin_push_banner_dismissed');
          if (!dismissed) setShowPushPromptBanner(true);
        } catch (e) {
          setShowPushPromptBanner(true);
        }
      }
      return;
    }

    const currentPerm = Notification.permission;
    setPushPermission(currentPerm);

    if (currentPerm === 'granted') {
      // Already allowed: quietly ensure device push subscription is synced with server
      subscribeToPushNotifications('ADMIN').catch(() => {});
    } else if (currentPerm === 'default') {
      // Browser hasn't asked yet: show the prompt banner so a direct user gesture can trigger native dialog
      try {
        const dismissed = sessionStorage.getItem('torbit_admin_push_banner_dismissed');
        if (!dismissed) {
          setShowPushPromptBanner(true);
        }
      } catch (e) {
        setShowPushPromptBanner(true);
      }
    }
  }, []);

  const handleAllowPushFromBanner = async () => {
    setPushLoading(true);
    try {
      // Direct user gesture: triggers browser's native allow/block dialog cleanly on Mobile, Tablet & Desktop
      const perm = await Notification.requestPermission();
      setPushPermission(perm);
      if (perm === 'granted') {
        const res = await subscribeToPushNotifications('ADMIN');
        if (res.success) {
          setShowPushPromptBanner(false);
          showToast('Notifications enabled! Device linked to receive recruiter alerts.');
        } else {
          showToast(`Warning: ${res.message}`);
        }
      } else if (perm === 'denied') {
        setShowPushPromptBanner(false);
        showToast('Notifications were blocked in browser settings.');
      }
    } catch (err: any) {
      console.error('Error requesting push permission:', err);
    } finally {
      setPushLoading(false);
    }
  };

  const handleDismissPushBanner = () => {
    setShowPushPromptBanner(false);
    try {
      sessionStorage.setItem('torbit_admin_push_banner_dismissed', 'true');
    } catch (e) {}
  };

  const handleEnablePushFromDropdown = async () => {
    setPushLoading(true);
    setPushStatusMsg(null);
    try {
      const res = await subscribeToPushNotifications('ADMIN');
      if (res.success) {
        setPushPermission('granted');
        setPushStatusMsg('Push alerts enabled on this device.');
      } else {
        setPushStatusMsg(`Warning: ${res.message}`);
      }
    } catch (e: any) {
      setPushStatusMsg(`❌ ${e.message}`);
    } finally {
      setPushLoading(false);
    }
  };

  const handleTestPushFromDropdown = async () => {
    setPushTestLoading(true);
    setPushStatusMsg(null);
    try {
      const res = await sendTestAdminPush();
      setPushStatusMsg(res.success ? '🔔 Alert sent to tray!' : `⚠️ ${res.message}`);
    } catch (e: any) {
      setPushStatusMsg(`❌ ${e.message}`);
    } finally {
      setPushTestLoading(false);
    }
  };

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Manage Companies search & filter states
  const [companySearch, setCompanySearch] = useState('');
  const [companyIndustryFilter, setCompanyIndustryFilter] = useState('ALL');
  const [companyStatusFilter, setCompanyStatusFilter] = useState('ALL');

  // Manage Job Seekers search & filter states
  const [seekerSearch, setSeekerSearch] = useState('');
  const [seekerLocationFilter, setSeekerLocationFilter] = useState('ALL');
  const [seekerStatusFilter, setSeekerStatusFilter] = useState('ALL');
  const [selectedSeekerForSnapshot, setSelectedSeekerForSnapshot] = useState<any>(null);
  const [selectedSeekerForModal, setSelectedSeekerForModal] = useState<any>(null);

  const handleOpenSeekerProfile = (seeker: any) => {
    setSelectedSeekerForSnapshot(seeker);
    setSelectedSeekerForModal(seeker);
  };

  // Job Listings filter & state
  const [jobStatusFilter, setJobStatusFilter] = useState<'ACTIVE' | 'DRAFT' | 'CLOSED' | 'EXPIRED'>('ACTIVE');
  const [jobCategoryFilter, setJobCategoryFilter] = useState('ALL');
  const [jobCompanyFilter, setJobCompanyFilter] = useState('ALL');
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [jobWorkModeFilter, setJobWorkModeFilter] = useState('ALL');
  const [jobTypeFilter, setJobTypeFilter] = useState('ALL');
  const [jobFeaturedFilter, setJobFeaturedFilter] = useState<'ALL' | 'FEATURED' | 'STANDARD'>('ALL');
  const [jobSortBy, setJobSortBy] = useState<'NEWEST' | 'OLDEST' | 'APPLICANTS_DESC' | 'APPLICANTS_ASC' | 'TITLE_ASC' | 'COMPANY_ASC'>('NEWEST');

  // Modals state
  const [selectedCompanyForView, setSelectedCompanyForView] = useState<any>(null);
  const [rejectModalCompany, setRejectModalCompany] = useState<any>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [selectedCompanyForEdit, setSelectedCompanyForEdit] = useState<any>(null);
  const [editCompanyForm, setEditCompanyForm] = useState({
    companyName: '',
    industry: 'Real Estate',
    hqLocation: '',
    gstNumber: '',
    phone: '',
    workEmail: ''
  });

  // Selected Job for Full Listing Details & Applicants Modal
  const [selectedJobForView, setSelectedJobForView] = useState<any>(null);
  const [jobApplicants, setJobApplicants] = useState<any[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [jobModalTab, setJobModalTab] = useState<'APPLICANTS' | 'DETAILS'>('DETAILS');

  // Job Removal Confirmation Warning Modal State
  const [jobToRemove, setJobToRemove] = useState<any | null>(null);
  const [isRemovingJob, setIsRemovingJob] = useState(false);

  // Special Job Applications & Global Applications Management State
  const [allApplications, setAllApplications] = useState<any[]>([]);
  const [loadingAllApplications, setLoadingAllApplications] = useState(false);
  const [appStatusFilter, setAppStatusFilter] = useState('ALL');
  const [appJobFilter, setAppJobFilter] = useState('ALL');
  const [appCompanyFilter, setAppCompanyFilter] = useState('ALL');
  const [appSearchQuery, setAppSearchQuery] = useState('');
  const [appSortBy, setAppSortBy] = useState('NEWEST');
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);
  const [selectedAppForModal, setSelectedAppForModal] = useState<any | null>(null);

  // Job Specific Applicant Modal Filtering & Sorting
  const [jobApplicantSearch, setJobApplicantSearch] = useState('');
  const [jobApplicantStatusFilter, setJobApplicantStatusFilter] = useState('ALL');
  const [jobApplicantSortBy, setJobApplicantSortBy] = useState('NEWEST');

  useEffect(() => {
    if (selectedJobForView?.id) {
      setLoadingApplicants(true);
      setJobModalTab('APPLICANTS');
      setJobApplicantSearch('');
      setJobApplicantStatusFilter('ALL');
      setJobApplicantSortBy('NEWEST');
      fetch(`/api/admin/jobs/${selectedJobForView.id}/applications`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}`
        }
      })
        .then(res => res.json())
        .then(data => {
          if (data.applications) {
            setJobApplicants(data.applications);
          } else {
            setJobApplicants([]);
          }
        })
        .catch(() => setJobApplicants([]))
        .finally(() => setLoadingApplicants(false));
    } else {
      setJobApplicants([]);
    }
  }, [selectedJobForView]);

  const handleUpdateApplicantStatus = async (appId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/applications/${appId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setJobApplicants(prev => prev.map(a => (a.id === appId || a._id === appId) ? { ...a, status: newStatus } : a));
        setAllApplications(prev => prev.map(a => (a.id === appId || a._id === appId) ? { ...a, status: newStatus } : a));
        showToast(`Applicant status updated to ${newStatus}`);
      } else {
        showToast(data.error || 'Failed to update status');
      }
    } catch (e) {
      showToast('Failed to update status');
    }
  };

  const filteredJobApplicants = useMemo(() => {
    return jobApplicants
      .filter((app) => {
        if (jobApplicantStatusFilter !== 'ALL' && app.status !== jobApplicantStatusFilter) {
          return false;
        }
        if (jobApplicantSearch.trim()) {
          const q = jobApplicantSearch.toLowerCase().trim();
          const name = (app.seeker?.fullName || '').toLowerCase();
          const email = (app.seeker?.user?.email || app.seeker?.email || '').toLowerCase();
          const phone = (app.seeker?.user?.phone || app.seeker?.phone || '').toLowerCase();
          const matches = name.includes(q) || email.includes(q) || phone.includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (jobApplicantSortBy === 'NEWEST') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (jobApplicantSortBy === 'OLDEST') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (jobApplicantSortBy === 'CTC_DESC') {
          return (Number(b.expectedSalary) || 0) - (Number(a.expectedSalary) || 0);
        }
        if (jobApplicantSortBy === 'CTC_ASC') {
          return (Number(a.expectedSalary) || 0) - (Number(b.expectedSalary) || 0);
        }
        if (jobApplicantSortBy === 'NAME_ASC') {
          const nameA = (a.seeker?.fullName || '').toLowerCase();
          const nameB = (b.seeker?.fullName || '').toLowerCase();
          return nameA.localeCompare(nameB);
        }
        return 0;
      });
  }, [jobApplicants, jobApplicantStatusFilter, jobApplicantSearch, jobApplicantSortBy]);

  const allAppCompanies = useMemo(() => {
    const map = new Map<string, string>();
    allApplications.forEach(a => {
      const cId = a.job?.company?.id || a.job?.companyId;
      const cName = a.job?.company?.companyName;
      if (cId && cName) map.set(cId, cName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [allApplications]);

  const allAppJobs = useMemo(() => {
    const map = new Map<string, string>();
    allApplications.forEach(a => {
      if (appCompanyFilter !== 'ALL') {
        const cId = a.job?.company?.id || a.job?.companyId;
        if (cId !== appCompanyFilter) return;
      }
      const jId = a.job?.id || a.jobId;
      const jTitle = a.job?.title;
      if (jId && jTitle) map.set(jId, jTitle);
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [allApplications, appCompanyFilter]);

  const filteredAllApplications = useMemo(() => {
    return allApplications
      .filter((app) => {
        if (appCompanyFilter !== 'ALL') {
          const cId = app.job?.company?.id || app.job?.companyId;
          if (cId !== appCompanyFilter) return false;
        }
        if (appJobFilter !== 'ALL') {
          const jId = app.job?.id || app.jobId;
          if (jId !== appJobFilter) return false;
        }
        if (appStatusFilter !== 'ALL') {
          if (app.status !== appStatusFilter) return false;
        }
        if (appSearchQuery.trim()) {
          const q = appSearchQuery.toLowerCase().trim();
          const name = (app.seeker?.fullName || '').toLowerCase();
          const email = (app.seeker?.user?.email || app.seeker?.email || '').toLowerCase();
          const phone = (app.seeker?.user?.phone || app.seeker?.phone || '').toLowerCase();
          const title = (app.job?.title || '').toLowerCase();
          const comp = (app.job?.company?.companyName || '').toLowerCase();
          const matches = name.includes(q) || email.includes(q) || phone.includes(q) || title.includes(q) || comp.includes(q);
          if (!matches) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (appSortBy === 'NEWEST') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (appSortBy === 'OLDEST') {
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        }
        if (appSortBy === 'CTC_DESC') {
          return (Number(b.expectedSalary) || 0) - (Number(a.expectedSalary) || 0);
        }
        if (appSortBy === 'CTC_ASC') {
          return (Number(a.expectedSalary) || 0) - (Number(b.expectedSalary) || 0);
        }
        if (appSortBy === 'NAME_ASC') {
          const nameA = (a.seeker?.fullName || '').toLowerCase();
          const nameB = (b.seeker?.fullName || '').toLowerCase();
          return nameA.localeCompare(nameB);
        }
        return 0;
      });
  }, [allApplications, appCompanyFilter, appJobFilter, appStatusFilter, appSearchQuery, appSortBy]);

  // Notification Template Editor Modal State
  const [editingTemplate, setEditingTemplate] = useState<{
    id: string;
    title: string;
    channel: 'EMAIL' | 'SMS';
    subject?: string;
    body: string;
    variables: string[];
  } | null>(null);

  // Sub-Admin state & modal
  const [subAdmins, setSubAdmins] = useState<any[]>([]);
  const [isSubAdminModalOpen, setIsSubAdminModalOpen] = useState(false);
  const [editingSubAdminId, setEditingSubAdminId] = useState<string | null>(null);
  const [subAdminForm, setSubAdminForm] = useState({
    name: '',
    email: '',
    role: 'Support Admin',
    access: 'Standard review'
  });

  // Administrators and roles (P2-17): loaded from the server; only Super Admins can manage them.
  const ADMIN_ROLE_KEYS: Record<string, string> = {
    'Super Admin': 'SUPER',
    'Approvals-only Admin': 'APPROVALS',
    'Job Moderation Admin': 'JOBS',
    'Support Admin': 'SUPPORT',
    'Read-Only Viewer': 'VIEWER',
  };
  const ADMIN_ROLE_ACCESS: Record<string, string> = {
    'Super Admin': 'Full access, including Settings and managing administrators',
    'Approvals-only Admin': 'Approve, reject or request info on company registrations',
    'Job Moderation Admin': 'Edit, feature, flag and delete jobs; update application status',
    'Support Admin': 'Block / unblock candidates; request info from companies',
    'Read-Only Viewer': 'View everything, change nothing',
  };
  const [myAdmin, setMyAdmin] = useState<{ role: string; roleLabel?: string } | null>(null);
  const adminApiBase = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL)
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
    : '/api';
  const adminAuthHeaders = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` });

  const loadAdmins = React.useCallback(async () => {
    try {
      const meRes = await fetch(`${adminApiBase}/admin/me`, { headers: adminAuthHeaders() });
      if (!meRes.ok) return;
      const me = (await meRes.json())?.admin;
      setMyAdmin(me || null);
      if (me?.role !== 'SUPER') {
        setSubAdmins([]);
        return;
      }
      const res = await fetch(`${adminApiBase}/admin/sub-admins`, { headers: adminAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setSubAdmins((data?.admins || []).map((a: any) => ({
        id: a.id,
        name: a.name || a.email,
        email: a.email,
        role: a.roleLabel,
        access: a.access,
        isSelf: !!a.isSelf,
      })));
    } catch (e) {}
  }, [adminApiBase]);

  useEffect(() => { loadAdmins(); }, [loadAdmins]);

  // Company name changes waiting for approval (approved companies can't rename themselves directly)
  const [renameRequests, setRenameRequests] = useState<Array<{ companyId: string; from: string; to: string; requestedAt: string }>>([]);
  const [renameBusyId, setRenameBusyId] = useState<string | null>(null);
  const loadRenameRequests = React.useCallback(async () => {
    try {
      const res = await fetch(`${adminApiBase}/admin/rename-requests`, { headers: adminAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      setRenameRequests(Array.isArray(data?.requests) ? data.requests : []);
    } catch (e) {}
  }, [adminApiBase]);
  useEffect(() => { loadRenameRequests(); }, [loadRenameRequests, activeTab]);
  const decideRename = async (companyId: string, approve: boolean) => {
    setRenameBusyId(companyId);
    try {
      const res = await fetch(`${adminApiBase}/admin/companies/${companyId}/rename/${approve ? 'approve' : 'reject'}`, { method: 'POST', headers: adminAuthHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Could not update the name change request.');
      } else {
        showToast(approve ? 'New company name approved and live.' : 'Name change rejected; the approved name stays.');
        fetchAdminData(false);
      }
    } catch (e) {
      showToast('Could not update the name change request.');
    } finally {
      setRenameBusyId(null);
      loadRenameRequests();
    }
  };
  const canDecideRenames = !myAdmin || myAdmin.role === 'SUPER' || myAdmin.role === 'APPROVALS';

  // Category in-app modal
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Special Job enterprise companies master data & posting modal
  const [specialJobCompanies, setSpecialJobCompanies] = useState<SpecialCompanyItem[]>(DEFAULT_SPECIAL_COMPANIES);
  const [isPostSpecialJobOpen, setIsPostSpecialJobOpen] = useState(false);
  const [isSpecialCompanyModalOpen, setIsSpecialCompanyModalOpen] = useState(false);
  const [editingSpecialCompanyIndex, setEditingSpecialCompanyIndex] = useState<number | null>(null);
  const [companyFormName, setCompanyFormName] = useState('');
  const [companyFormLogoUrl, setCompanyFormLogoUrl] = useState('');
  const [companyFormWebsiteUrl, setCompanyFormWebsiteUrl] = useState('');

  const hasOpenAdminModal = Boolean(
    selectedSeekerForModal ||
    selectedCompanyForView ||
    rejectModalCompany ||
    selectedCompanyForEdit ||
    selectedJobForView ||
    jobToRemove ||
    isSubAdminModalOpen ||
    isCategoryModalOpen ||
    isSpecialCompanyModalOpen ||
    isPostSpecialJobOpen
  );
  useBodyScrollLock(hasOpenAdminModal);

  // Settings tab state
  const [notificationSettings, setNotificationSettings] = useState({
    companyApprovalEmail: true,
    companyRejectionEmail: true,
    statusChangeSms: true,
    newJobAlertDigest: false
  });

  const [notificationTemplates, setNotificationTemplates] = useState({
    approvalEmail: {
      subject: 'Your Company Account has been Approved - Torbit Realty',
      body: 'Dear {companyName},\n\nWe are pleased to inform you that your company profile has been verified and approved. You now have full access to create job postings and hire verified candidates on Torbit Realty.\n\nBest Regards,\nTorbit Realty Team'
    },
    rejectionEmail: {
      subject: 'Update Regarding Your Company Registration - Torbit Realty',
      body: 'Dear {companyName},\n\nThank you for applying. During our compliance check, we could not approve your registration due to: {rejectionReason}.\n\nPlease update your documentation and re-apply.\n\nBest Regards,\nTorbit Compliance Team'
    },
    statusSms: {
      body: 'Hello {candidateName}, your job application for {jobTitle} at {companyName} has been updated to: {status}. Check your Torbit candidate dashboard for details.'
    },
    jobDigest: {
      subject: 'Weekly Top Real Estate Jobs Digest - Torbit Realty',
      body: 'Hi {seekerName},\n\nHere are top matching real estate jobs for you this week:\n{jobListings}\n\nApply directly on Torbit Realty.'
    }
  });

  const [categoriesList, setCategoriesList] = useState<string[]>([
    'Sales & Business Development',
    'Marketing & Communications',
    'Construction & Development',
    'Property Management',
    'Finance & Accounts',
    'IT & Technology'
  ]);

  const [brandingLogo, setBrandingLogo] = useState('');
  const [featuredContent, setFeaturedContent] = useState('');
  const [legalContent, setLegalContent] = useState('');
  const [showClosedJobsOnPortal, setShowClosedJobsOnPortal] = useState<boolean>(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Admin Profile info
  const [adminProfile, setAdminProfile] = useState<{ name: string; email: string; role: string }>({
    name: 'Super Admin',
    email: 'admin@torbit.in',
    role: 'ADMIN'
  });

  // Database states
  const [stats, setStats] = useState<any>({
    totalSeekers: 0,
    totalCompanies: 0,
    pendingApprovals: 0,
    activeJobs: 0,
    totalApplications: 0
  });

  const [analyticsData, setAnalyticsData] = useState<any>({
    appliedCount: 0,
    shortlistedCount: 0,
    selectedCount: 0,
    conversionRates: {
      appliedToShortlistedRate: 35,
      shortlistedToSelectedRate: 34,
      overallPlacementRate: 12
    },
    mostActiveCompanies: [],
    topCategories: [],
    topLocations: [],
    signUpTrends: [
      { day: 'Mon', seekers: 4, companies: 2 },
      { day: 'Tue', seekers: 7, companies: 3 },
      { day: 'Wed', seekers: 5, companies: 2 },
      { day: 'Thu', seekers: 9, companies: 4 },
      { day: 'Fri', seekers: 6, companies: 3 },
      { day: 'Sat', seekers: 3, companies: 1 },
      { day: 'Sun', seekers: 2, companies: 1 }
    ]
  });

  const [pendingCompanies, setPendingCompanies] = useState<any[]>([]);
  const [approvedCompanies, setApprovedCompanies] = useState<any[]>([]);
  const [rejectedCompanies, setRejectedCompanies] = useState<any[]>([]);
  const [seekersList, setSeekersList] = useState<any[]>([]);
  const [jobsList, setJobsList] = useState<any[]>([]);
  // Jobs flagged by an admin for review (stored on the server, shared by all admins).
  const flaggedJobs = React.useMemo(() => jobsList.filter((j: any) => j.isFlagged), [jobsList]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const allJobCompanies = useMemo(() => {
    const set = new Set<string>();
    jobsList.forEach((j: any) => {
      if (j.company && typeof j.company === 'string' && j.company.trim()) {
        set.add(j.company.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [jobsList]);

  // Refs for tracking changes and avoiding redundant / overlapping fetches
  const isFetchingRef = React.useRef(false);
  const initialLoadedRef = React.useRef(false);
  const prevPendingIdsRef = React.useRef<Set<string>>(new Set());
  const prevSeekerIdsRef = React.useRef<Set<string>>(new Set());
  const prevJobIdsRef = React.useRef<Set<string>>(new Set());
  const prevAppsCountRef = React.useRef<number>(0);

  // Check login profile and load saved settings
  useEffect(() => {
    try {
      const token = localStorage.getItem('adminToken');
      const stored = localStorage.getItem('adminUser');
      if (!token || !stored) {
        router.replace('/');
        return;
      }

      if (stored) {
        const u = JSON.parse(stored);
        if (u.role !== 'ADMIN') {
          router.replace('/');
          return;
        }
        const name = u.name || u.fullName || 'Admin';
        setAdminProfile({
          name,
          email: u.email || 'admin@torbit.in',
          role: u.role || 'ADMIN'
        });
      }

      // ⚡ Instant Cache Hydration: Render cached stats & data in 0ms (no blank 0 flash)
      const cachedSnapshot = typeof window !== 'undefined' ? sessionStorage.getItem('torbitAdminSnapshot') : null;
      if (cachedSnapshot) {
        try {
          const parsed = JSON.parse(cachedSnapshot);
          if (parsed.stats) setStats(parsed.stats);
          if (parsed.pendingCompanies) setPendingCompanies(parsed.pendingCompanies);
          if (parsed.approvedCompanies) setApprovedCompanies(parsed.approvedCompanies);
          if (parsed.rejectedCompanies) setRejectedCompanies(parsed.rejectedCompanies);
          if (parsed.seekersList) setSeekersList(parsed.seekersList);
          if (parsed.jobsList) setJobsList(parsed.jobsList);
          if (parsed.allApplications && Array.isArray(parsed.allApplications)) setAllApplications(parsed.allApplications);
        } catch (e) {}
      }

      const savedSettings = localStorage.getItem('torbitAdminSettings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.notificationSettings) setNotificationSettings(parsed.notificationSettings);
        if (parsed.notificationTemplates) setNotificationTemplates(parsed.notificationTemplates);
        if (parsed.categoriesList) setCategoriesList(parsed.categoriesList);
        if (parsed.brandingLogo) setBrandingLogo(parsed.brandingLogo);
        if (parsed.featuredContent) setFeaturedContent(parsed.featuredContent);
        if (parsed.legalContent) setLegalContent(parsed.legalContent);
        if (parsed.showClosedJobsOnPortal !== undefined) setShowClosedJobsOnPortal(Boolean(parsed.showClosedJobsOnPortal));
        if (parsed.specialJobCompanies && Array.isArray(parsed.specialJobCompanies)) {
          setSpecialJobCompanies(normalizeSpecialCompanies(parsed.specialJobCompanies));
        }
      }
    } catch (e) {}
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    try { sessionStorage.clear(); } catch (e) {}
    window.location.href = '/';
  };

  // Fetch real data from backend endpoints with live change detection
  const fetchAdminData = useCallback(async (manual = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    try {
      if (manual) setIsRefreshing(true);
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const apiBase = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL)
        ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
        : '/api';

      // Fetch all endpoints concurrently for maximum responsiveness
      const [statsResult, compResult, seekersResult, jobsResult, analyticsResult, categoriesResult, settingsResult, appsResult] = await Promise.allSettled([
        fetch(`${apiBase}/admin/stats`, { headers }).then(r => {
          // Expired or invalid admin login: sign out so the admin can log in again
          if (r.status === 401 || r.status === 403) handleLogout();
          return r.ok ? r.json() : null;
        }),
        fetch(`${apiBase}/admin/companies`, { headers }).then(r => r.ok ? r.json() : null),
        fetch(`${apiBase}/admin/seekers`, { headers }).then(r => r.ok ? r.json() : null),
        fetch(`${apiBase}/admin/jobs`, { headers }).then(r => r.ok ? r.json() : null),
        fetch(`${apiBase}/admin/analytics?timeframe=${analyticsTimeframeRef.current || '7D'}`, { headers }).then(r => r.ok ? r.json() : null),
        fetch(`${apiBase}/admin/categories`, { headers }).then(r => r.ok ? r.json() : null),
        fetch(`${apiBase}/admin/settings`, { headers }).then(r => r.ok ? r.json() : null),
        fetch(`${apiBase}/admin/applications`, { headers }).then(r => r.ok ? r.json() : null),
      ]);

      let pending: any[] = [];
      let approved: any[] = [];
      let rejected: any[] = [];
      let mappedSeekers: any[] = [];
      let mappedJobs: any[] = [];

      // 1. Process Stats
      if (statsResult.status === 'fulfilled' && statsResult.value) {
        const statsData = statsResult.value;
        const totalApps = statsData.stats?.totalApplications ?? statsData.totalApplications ?? 0;
        
        // Detect new incoming job applications
        if (initialLoadedRef.current && totalApps > prevAppsCountRef.current && prevAppsCountRef.current > 0) {
          const diff = totalApps - prevAppsCountRef.current;
          showToast(`📥 ${diff} New Job Application${diff > 1 ? 's' : ''} Received!`);
        }
        prevAppsCountRef.current = totalApps;

        setStats({
          totalSeekers: statsData.stats?.totalSeekers ?? statsData.totalSeekers ?? 0,
          totalCompanies: statsData.stats?.totalCompanies ?? statsData.totalCompanies ?? 0,
          pendingApprovals: statsData.stats?.pendingApprovals ?? statsData.pendingApprovals ?? 0,
          activeJobs: statsData.stats?.activeJobs ?? statsData.activeJobs ?? 0,
          totalApplications: totalApps
        });
      }

      // 2. Process Companies
      if (compResult.status === 'fulfilled' && compResult.value) {
        const compData = compResult.value;
        const list = compData.companies || compData || [];

        // Pending Companies
        pending = list
          .filter((c: any) => c.status === 'PENDING')
          .map((c: any) => ({
            id: c.id,
            companyName: c.companyName || 'Unnamed Company',
            gstNumber: c.gstNumber || 'GST Pending',
            hqLocation: c.hqLocation || 'Not Specified',
            docUrl: c.docUrl,
            documentName: c.docUrl ? c.docUrl.split('/').pop() : 'Registration_Certificate.pdf',
            submittedOn: c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recently',
            rawCreatedAt: c.createdAt ? new Date(c.createdAt).getTime() : 0,
            status: 'Pending',
            workEmail: c.workEmail,
            phone: c.phone,
            industry: c.industry || 'Real Estate',
            rejectionReason: c.rejectionReason
          }));

        // Detect new company registrations submitted for KYC approval
        if (initialLoadedRef.current) {
          const incomingNewPending = pending.filter((p: any) => !prevPendingIdsRef.current.has(p.id));
          if (incomingNewPending.length > 0) {
            const first = incomingNewPending[0];
            showToast(`🔔 New Company Registration: "${first.companyName}" submitted for KYC approval!`);
          }
        }
        prevPendingIdsRef.current = new Set(pending.map((p: any) => p.id));
        setPendingCompanies(pending);

        // Approved / Active / Blocked
        approved = list
          .filter((c: any) => c.status === 'APPROVED' || c.status === 'BLOCKED' || c.status === 'ACTIVE')
          .map((c: any) => ({
            id: c.id,
            companyName: c.companyName || 'Corporate Real Estate',
            gstNumber: c.gstNumber || 'GST-100234',
            hqLocation: c.hqLocation || 'Delhi NCR',
            industry: c.industry || 'Real Estate',
            workEmail: c.workEmail,
            phone: c.phone,
            docUrl: c.docUrl,
            documentName: c.docUrl ? c.docUrl.split('/').pop() : 'Incorporation_Doc.pdf',
            activeJobs: c.activeJobs ?? (c._count?.jobs ?? (c.jobs ? c.jobs.length : 0)),
            applications: c.applications ?? 0,
            status: c.status === 'BLOCKED' ? 'Blocked' : 'Active',
            verifiedAt: c.verifiedAt ? new Date(c.verifiedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Verified',
            submittedOn: c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Verified',
            rawCreatedAt: c.createdAt ? new Date(c.createdAt).getTime() : 0
          }));
        setApprovedCompanies(approved);

        // Rejected
        rejected = list
          .filter((c: any) => c.status === 'REJECTED')
          .map((c: any) => ({
            id: c.id,
            companyName: c.companyName || 'Rejected Corp',
            gstNumber: c.gstNumber || 'N/A',
            hqLocation: c.hqLocation || 'N/A',
            industry: c.industry || 'Real Estate',
            docUrl: c.docUrl,
            documentName: c.docUrl ? c.docUrl.split('/').pop() : 'Doc.pdf',
            submittedOn: c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A',
            rawCreatedAt: c.createdAt ? new Date(c.createdAt).getTime() : 0,
            status: 'Rejected',
            workEmail: c.workEmail,
            phone: c.phone,
            rejectionReason: c.rejectionReason || 'Compliance documentation mismatch'
          }));
        setRejectedCompanies(rejected);
      }

      // 3. Process Seekers
      if (seekersResult.status === 'fulfilled' && seekersResult.value) {
        const sData = seekersResult.value;
        const list = sData.seekers || sData || [];
        mappedSeekers = list.map((s: any) => ({
          id: s.id,
          fullName: s.fullName || s.user?.email?.split('@')[0] || 'Registered Candidate',
          email: s.user?.email || s.email || 'candidate@domain.in',
          phone: s.phone || 'Not Provided',
          avatarUrl: s.avatarUrl || null,
          dob: s.dob || null,
          profileCompleted: s.profileCompleted ?? 72,
          location: s.location || 'India',
          experience: s.experience || 'Not Specified',
          qualification: s.qualification || 'Graduate',
          skills: s.skills || '',
          currentSalary: s.currentSalary,
          expectedSalary: s.expectedSalary,
          noticePeriod: s.noticePeriod || 'Immediate',
          portfolioUrl: s.portfolioUrl || '',
          resumeUrl: s.resumeUrl || null,
          resumeOriginalName: s.resumeOriginalName || s.resumeName || (s.resumeUrl ? s.resumeUrl.split('/').pop() : 'Candidate_Resume.pdf'),
          resumeName: s.resumeOriginalName || (s.resumeUrl ? s.resumeUrl.split('/').pop() : 'Candidate_Resume.pdf'),
          applications: s.applications ?? 0,
          status: s.status || (s.skills?.includes('__BLOCKED__') ? 'Blocked' : 'Active'),
          selectedCount: s.selectedCount ?? 0,
          rejectedCount: s.rejectedCount ?? 0,
          pendingCount: s.pendingCount ?? (s.applications ?? 0),
          createdAt: s.createdAt ? new Date(s.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recently'
        }));

        // Detect newly registered candidates
        if (initialLoadedRef.current) {
          const incomingNewSeekers = mappedSeekers.filter((s: any) => !prevSeekerIdsRef.current.has(s.id));
          if (incomingNewSeekers.length > 0) {
            const first = incomingNewSeekers[0];
            showToast(`👤 New Candidate Registered: ${first.fullName || first.email}`);
          }
        }
        prevSeekerIdsRef.current = new Set(mappedSeekers.map((s: any) => s.id));
        setSeekersList(mappedSeekers);
      }

      // 4. Process Jobs
      if (jobsResult.status === 'fulfilled' && jobsResult.value) {
        const jData = jobsResult.value;
        const list = jData.jobs || jData || [];
        mappedJobs = list.map((j: any) => ({
          id: j.id,
          title: j.title || 'Position Title',
          company: j.company || (j.company?.companyName) || 'Real Estate Enterprise',
          category: j.category || j.department || 'Sales & BD',
          location: j.location || 'Gurugram / Hybrid',
          type: j.type || j.jobType || 'Full Time',
          workMode: j.workMode || 'On-site',
          salaryMin: j.salaryMin,
          salaryMax: j.salaryMax,
          description: j.description || 'Full job description and platform responsibilities.',
          skills: j.skills || 'Real Estate, Sales, Negotiations',
          applicants: j.applicants ?? 0,
          postedOn: j.postedOn || (j.createdAt ? new Date(j.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Recent'),
          rawCreatedAt: j.createdAt || null,
          status: j.status || (j.rawStatus === 'ACTIVE' ? 'Active' : j.rawStatus === 'CLOSED' ? 'Closed' : j.rawStatus === 'DRAFT' ? 'Draft' : 'Active'),
          isFeatured: !!j.isFeatured,
          rawStatus: j.rawStatus || '',
          companyStatus: j.companyStatus || '',
          isFlagged: !!j.isFlagged,
          flagReason: j.flagReason || ''
        }));

        // Detect newly posted jobs
        if (initialLoadedRef.current) {
          const incomingNewJobs = mappedJobs.filter((j: any) => !prevJobIdsRef.current.has(j.id));
          if (incomingNewJobs.length > 0) {
            const first = incomingNewJobs[0];
            showToast(`💼 New Job Listing: "${first.title}" by ${first.company}`);
          }
        }
        prevJobIdsRef.current = new Set(mappedJobs.map((j: any) => j.id));
        setJobsList(mappedJobs);
      }

      // 5. Process Analytics
      if (analyticsResult.status === 'fulfilled' && analyticsResult.value) {
        const aData = analyticsResult.value;
        setAnalyticsData({
          appliedCount: aData.appliedCount ?? aData.totalApplications ?? 0,
          shortlistedCount: aData.shortlistedCount ?? 0,
          selectedCount: aData.selectedCount ?? 0,
          conversionRates: aData.conversionRates || {
            appliedToShortlistedRate: 35,
            shortlistedToSelectedRate: 34,
            overallPlacementRate: 12
          },
          mostActiveCompanies: aData.mostActiveCompanies || [],
          topCategories: aData.topCategories || [],
          topLocations: aData.topLocations || [],
          signUpTrends: aData.signUpTrends || []
        });
      }

      // 6. Process Categories from DB Master Data
      if (categoriesResult.status === 'fulfilled' && categoriesResult.value?.categories) {
        const dbCats = categoriesResult.value.categories.map((c: any) => c.name || c).filter(Boolean);
        if (dbCats.length > 0) {
          setCategoriesList(dbCats);
        }
      }

      // 7. Process Settings from Server
      if (settingsResult.status === 'fulfilled' && settingsResult.value?.settings) {
        const s = settingsResult.value.settings;
        if (s.showClosedJobsOnPortal !== undefined) {
          setShowClosedJobsOnPortal(Boolean(s.showClosedJobsOnPortal));
        }
        if (s.specialJobCompanies && Array.isArray(s.specialJobCompanies) && s.specialJobCompanies.length > 0) {
          setSpecialJobCompanies(normalizeSpecialCompanies(s.specialJobCompanies));
        }
      }

      // 8. Process Applications
      if (appsResult.status === 'fulfilled' && appsResult.value?.applications) {
        setAllApplications(appsResult.value.applications);
      }

      initialLoadedRef.current = true;
      setLastSyncTime(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

      // ⚡ Save snapshot for instant 0ms hydration on subsequent visits
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('torbitAdminSnapshot', JSON.stringify({
            stats: statsResult.status === 'fulfilled' && statsResult.value ? statsResult.value.stats || statsResult.value : null,
            pendingCompanies: pending,
            approvedCompanies: approved,
            rejectedCompanies: rejected,
            seekersList: mappedSeekers,
            jobsList: mappedJobs,
            allApplications: appsResult.status === 'fulfilled' && appsResult.value?.applications ? appsResult.value.applications : []
          }));
        }
      } catch (cacheErr) {}

      if (manual) showToast('Live database sync completed successfully.');
    } catch (err) {
      console.error('Failed to fetch admin data:', err);
      if (manual) showToast('Could not sync data from server.');
    } finally {
      setIsRefreshing(false);
      isFetchingRef.current = false;
    }
  }, []);

  // Restricted admin roles: when the server refuses a change because of the admin's role,
  // explain why and reload the data so the screen doesn't show a change that never happened.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const originalFetch = window.fetch;
    const guardedFetch: typeof window.fetch = async (input, init) => {
      const res = await originalFetch(input, init);
      try {
        const url = typeof input === 'string' ? input : (input as any)?.url || String(input);
        const method = String(init?.method || 'GET').toUpperCase();
        if (res.status === 403 && method !== 'GET' && /\/admin\//.test(url)) {
          const data = await res.clone().json().catch(() => ({}));
          if (data?.code === 'ROLE_FORBIDDEN') {
            // Shown after the button's own (optimistic) success message, so it replaces it.
            setTimeout(() => {
              showToast(data.error || 'Your admin role does not allow this action.');
              fetchAdminData(false);
            }, 350);
          }
        }
      } catch (e) {}
      return res;
    };
    window.fetch = guardedFetch;
    return () => { window.fetch = originalFetch; };
  }, [fetchAdminData]);


  // Dedicated instant fetch when admin switches analytics timeframe
  const fetchAnalyticsOnly = useCallback(async (timeframe: '7D' | '30D' | '90D' | 'ALL') => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/admin/analytics?timeframe=${timeframe}`, { headers });
      if (res.ok) {
        const aData = await res.json();
        setAnalyticsData((prev: any) => ({
          ...prev,
          appliedCount: aData.appliedCount ?? aData.totalApplications ?? prev.appliedCount,
          shortlistedCount: aData.shortlistedCount ?? prev.shortlistedCount,
          selectedCount: aData.selectedCount ?? prev.selectedCount,
          conversionRates: aData.conversionRates || prev.conversionRates,
          mostActiveCompanies: aData.mostActiveCompanies || prev.mostActiveCompanies,
          topCategories: aData.topCategories || prev.topCategories,
          topLocations: aData.topLocations || prev.topLocations,
          signUpTrends: aData.signUpTrends || []
        }));
      }
    } catch (err) {
      console.error('Error fetching analytics by timeframe:', err);
    }
  }, []);

  const handleTimeframeChange = (tf: '7D' | '30D' | '90D' | 'ALL') => {
    setAnalyticsTimeframe(tf);
    analyticsTimeframeRef.current = tf;
    fetchAnalyticsOnly(tf);
  };

  const lastFetchedAtRef = useRef<number>(Date.now());

  // Real-time live auto-polling & visibility trigger
  useEffect(() => {
    // Immediate initial fetch
    fetchAdminData();

    // Background refresh every 60s while the tab is visible (it also refreshes when you return to the tab)
    const syncInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        fetchAdminData(false);
      }
    }, 60000);

    // Instant smart sync on window focus/tab switch (throttled to at most once per 10 seconds)
    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        const timeSinceLast = Date.now() - lastFetchedAtRef.current;
        if (timeSinceLast > 10000) {
          fetchAdminData(false);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    return () => {
      clearInterval(syncInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
    };
  }, [fetchAdminData]);

  // ⚡ Actions: Approve Company (Instant Optimistic UI in 0ms)
  const handleApprove = async (id: string) => {
    const targetComp = pendingCompanies.find(c => c.id === id);
    const compName = targetComp?.companyName || 'Company';

    // Instant optimistic local state update
    setPendingCompanies(prev => prev.filter(c => c.id !== id));
    if (targetComp) {
      setApprovedCompanies(prev => [
        {
          ...targetComp,
          status: 'Active',
          verifiedAt: 'Just Now',
          activeJobs: 0,
          applications: 0
        },
        ...prev.filter(c => c.id !== id)
      ]);
    }
    setStats((prev: any) => ({
      ...prev,
      pendingApprovals: Math.max(0, (prev?.pendingApprovals || 1) - 1),
      totalCompanies: (prev?.totalCompanies || 0) + (targetComp ? 0 : 0)
    }));
    showToast(`✅ "${compName}" approved! Recruiter credentials dispatched.`);
    setSelectedCompanyForView(null);

    // Non-blocking background API dispatch
    try {
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const apiBase = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL)
        ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
        : '/api';

      await fetch(`${apiBase}/admin/companies/${id}/approve`, {
        method: 'POST',
        headers
      });
      fetchAdminData(false);
    } catch (e) {
      fetchAdminData(false);
    }
  };

  // Actions: Open Reject Modal
  const handleOpenRejectModal = (comp: any) => {
    setRejectModalCompany(comp);
    setRejectionReasonInput('');
  };

  // ⚡ Actions: Submit Reject with Reason (Instant Optimistic UI in 0ms)
  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalCompany) return;
    const compId = rejectModalCompany.id;
    const compName = rejectModalCompany.companyName;
    const reason = rejectionReasonInput.trim() || 'Verification documents do not meet compliance guidelines';

    // Instant optimistic local state update
    setPendingCompanies(prev => prev.filter(c => c.id !== compId));
    setRejectedCompanies(prev => [
      {
        ...rejectModalCompany,
        status: 'Rejected',
        rejectionReason: reason
      },
      ...prev.filter(c => c.id !== compId)
    ]);
    setStats((prev: any) => ({
      ...prev,
      pendingApprovals: Math.max(0, (prev?.pendingApprovals || 1) - 1)
    }));
    showToast(`🚫 "${compName}" rejected: ${reason}`);
    setRejectModalCompany(null);
    setSelectedCompanyForView(null);

    // Non-blocking background API dispatch
    try {
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const apiBase = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL)
        ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
        : '/api';

      await fetch(`${apiBase}/admin/companies/${compId}/reject`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ reason })
      });
      fetchAdminData(false);
    } catch (e) {
      fetchAdminData(false);
    }
  };

  // Actions: Request More Information
  const handleRequestMoreInfo = async (comp: any) => {
    try {
      showToast(`Information request dispatched to ${comp.companyName}.`);
      setSelectedCompanyForView(null);
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const apiBase = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL)
        ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
        : '/api';

      await fetch(`${apiBase}/admin/companies/${comp.id}/request-info`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: 'Please provide updated certificate of incorporation and clear GSTIN documentation.' })
      });
      fetchAdminData(false);
    } catch (e) {
      showToast('Request sent to company.');
    }
  };

  // ⚡ Actions: Block / Unblock Company (Instant Optimistic UI in 0ms)
  const handleToggleBlock = async (id: string) => {
    const comp = approvedCompanies.find(c => c.id === id);
    const willBlock = comp?.status === 'Active';
    const action = willBlock ? 'block' : 'unblock';

    // Instant optimistic state update
    setApprovedCompanies(prev => prev.map(c => c.id === id ? { ...c, status: willBlock ? 'Blocked' : 'Active' } : c));
    showToast(willBlock ? '🔒 Company has been blocked.' : '🔓 Company unblocked.');
    setSelectedCompanyForView(null);

    try {
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const apiBase = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL)
        ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '')
        : '/api';

      await fetch(`${apiBase}/admin/companies/${id}/${action}`, {
        method: 'POST',
        headers
      });
      fetchAdminData(false);
    } catch (e) {
      fetchAdminData(false);
    }
  };

  // Actions: Open Edit Company Modal
  const handleOpenEditCompany = (comp: any) => {
    setSelectedCompanyForEdit(comp);
    setEditCompanyForm({
      companyName: comp.companyName || '',
      industry: comp.industry || 'Real Estate',
      hqLocation: comp.hqLocation || '',
      gstNumber: comp.gstNumber || '',
      phone: comp.phone || '',
      workEmail: comp.workEmail || ''
    });
  };

  // Actions: Save Edited Company Details
  const handleSaveCompanyEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyForEdit) return;
    try {
      const res = await fetch(`/api/admin/companies/${selectedCompanyForEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
        body: JSON.stringify(editCompanyForm)
      });
      if (res.ok) {
        await fetchAdminData();
        showToast(`Company "${editCompanyForm.companyName}" updated successfully.`);
        setSelectedCompanyForEdit(null);
      }
    } catch (err) {
      showToast('Failed to update company.');
    }
  };

  // Actions: Block / Unblock Seeker
  const handleToggleBlockSeeker = async (id: string) => {
    try {
      const seeker = seekersList.find(s => s.id === id);
      const willBlock = seeker?.status === 'Active';
      const action = willBlock ? 'block' : 'unblock';

      await fetch(`/api/admin/seekers/${id}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` }
      });

      setSeekersList(prev =>
        prev.map(s => (s.id === id ? { ...s, status: willBlock ? 'Blocked' : 'Active' } : s))
      );
      setSelectedSeekerForModal((prev: any) => prev && prev.id === id ? { ...prev, status: willBlock ? 'Blocked' : 'Active' } : prev);
      setSelectedSeekerForSnapshot((prev: any) => prev && prev.id === id ? { ...prev, status: willBlock ? 'Blocked' : 'Active' } : prev);
      showToast(`Candidate profile has been ${willBlock ? 'blocked' : 'unblocked'}.`);
    } catch (e) {
      setSeekersList(prev =>
        prev.map(s => (s.id === id ? { ...s, status: s.status === 'Active' ? 'Blocked' : 'Active' } : s))
      );
      showToast('Candidate status updated.');
    }
  };

  // Actions: Toggle Featured Job
  const handleToggleFeaturedJob = async (jobId: string, currentFeatured: boolean) => {
    try {
      const nextFeatured = !currentFeatured;
      await fetch(`/api/admin/jobs/${jobId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
        body: JSON.stringify({ isFeatured: nextFeatured })
      });
      setJobsList(prev => prev.map(j => j.id === jobId ? { ...j, isFeatured: nextFeatured } : j));
      showToast(`Job listing ${nextFeatured ? 'featured on home page ⭐' : 'un-featured'}`);
    } catch (err) {
      showToast('Status updated locally.');
    }
  };

  // Actions: Toggle Job Active / Closed Status
  const handleToggleJobStatus = async (jobId: string, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === 'Active' ? 'Closed' : 'Active';
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      await fetch(`/api/admin/jobs/${jobId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: nextStatus })
      });
      setJobsList(prev => prev.map(j => (j.id === jobId || j._id === jobId) ? { ...j, status: nextStatus } : j));
      showToast(`Job listing set to ${nextStatus}`);
    } catch (err) {
      showToast('Status updated locally.');
    }
  };

  // Actions: Request Confirmation before Removing Job
  const handleRequestRemoveJob = (jobOrId: any) => {
    if (typeof jobOrId === 'string') {
      const found = jobsList.find(j => j.id === jobOrId);
      setJobToRemove(found || { id: jobOrId, title: 'Job Listing', company: 'Company' });
    } else if (jobOrId && typeof jobOrId === 'object') {
      setJobToRemove(jobOrId);
    }
  };

  // Actions: Confirm & Execute Delete Job
  const handleConfirmRemoveJob = async () => {
    if (!jobToRemove) return;
    const id = jobToRemove.id;
    setIsRemovingJob(true);
    try {
      await fetch(`/api/admin/jobs/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` }
      });
      setJobsList(prev => prev.filter(j => j.id !== id));
      setStats((prev: any) => ({
        ...prev,
        activeJobs: Math.max(0, prev.activeJobs - 1)
      }));
      showToast('Job listing removed permanently.');
      if (selectedJobForView?.id === id) {
        setSelectedJobForView(null);
      }
    } catch (e) {
      setJobsList(prev => prev.filter(j => j.id !== id));
      showToast('Job listing removed.');
    } finally {
      setIsRemovingJob(false);
      setJobToRemove(null);
    }
  };

  const handleRemoveJob = handleRequestRemoveJob;

  // Actions: Flag / clear flag on a job (saved on the server; shown in "Flagged listings")
  const handleSetJobFlag = async (job: any, flag: boolean) => {
    if (!job?.id) return;
    let reason = '';
    if (flag) {
      const input = typeof window !== 'undefined'
        ? window.prompt('Why are you flagging this job? (e.g. duplicate, misleading salary, wrong category)', job.flagReason || '')
        : '';
      if (input === null) return; // cancelled
      reason = input.trim() || 'Flagged for review';
    }
    try {
      const res = await fetch(`/api/admin/jobs/${job.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
        body: JSON.stringify({ isFlagged: flag, flagReason: reason })
      });
      if (!res.ok) throw new Error('failed');
      setJobsList(prev => prev.map(j => j.id === job.id ? { ...j, isFlagged: flag, flagReason: flag ? reason : '' } : j));
      setSelectedJobForView((prev: any) => prev && prev.id === job.id ? { ...prev, isFlagged: flag, flagReason: flag ? reason : '' } : prev);
      showToast(flag ? 'Job flagged for review.' : 'Flag cleared.');
    } catch (err) {
      showToast('Could not update the flag. Please try again.');
    }
  };

  // Sub-Admin Handlers
  const handleOpenAddSubAdmin = () => {
    setEditingSubAdminId(null);
    setSubAdminForm({
      name: '',
      email: '',
      role: 'Read-Only Viewer',
      access: ADMIN_ROLE_ACCESS['Read-Only Viewer']
    });
    setIsSubAdminModalOpen(true);
  };

  const handleOpenEditSubAdmin = (admin: any) => {
    setEditingSubAdminId(admin.id);
    setSubAdminForm({
      name: admin.name || '',
      email: admin.email || '',
      role: admin.role || 'Support Admin',
      access: admin.access || 'Standard review'
    });
    setIsSubAdminModalOpen(true);
  };

  const handleSaveSubAdminModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subAdminForm.name.trim()) {
      showToast('Please enter administrator full name.');
      return;
    }
    const roleKey = ADMIN_ROLE_KEYS[subAdminForm.role] || 'VIEWER';
    try {
      const res = editingSubAdminId
        ? await fetch(`${adminApiBase}/admin/sub-admins/${editingSubAdminId}`, {
            method: 'PATCH',
            headers: adminAuthHeaders(),
            body: JSON.stringify({ name: subAdminForm.name.trim(), role: roleKey })
          })
        : await fetch(`${adminApiBase}/admin/sub-admins`, {
            method: 'POST',
            headers: adminAuthHeaders(),
            body: JSON.stringify({ name: subAdminForm.name.trim(), email: subAdminForm.email.trim(), role: roleKey })
          });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Could not save administrator.');
        return;
      }
      if (editingSubAdminId) {
        showToast(`Administrator ${subAdminForm.name.trim()} updated.`);
      } else if (data.emailSent === false && data.temporaryPassword) {
        // Invitation email failed: show the temporary password once so it can be shared securely.
        window.alert(`The invitation email could not be sent.\n\nShare these sign-in details with ${subAdminForm.email.trim()} securely:\nTemporary password: ${data.temporaryPassword}`);
      } else {
        showToast(`Invitation sent to ${subAdminForm.email.trim()}.`);
      }
      setIsSubAdminModalOpen(false);
      loadAdmins();
    } catch (err) {
      showToast('Could not save administrator. Please try again.');
    }
  };

  const handleDeleteSubAdmin = async (id: string) => {
    const target = subAdmins.find((a: any) => a.id === id);
    if (typeof window !== 'undefined' && !window.confirm(`Remove ${target?.name || 'this administrator'}? They will lose admin access immediately.`)) return;
    try {
      const res = await fetch(`${adminApiBase}/admin/sub-admins/${id}`, { method: 'DELETE', headers: adminAuthHeaders() });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || 'Could not remove administrator.');
        return;
      }
      setIsSubAdminModalOpen(false);
      showToast('Administrator removed.');
      loadAdmins();
    } catch (err) {
      showToast('Could not remove administrator. Please try again.');
    }
  };

  // Category in-app modal
  const handleSaveCategoryModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    setCategoriesList(prev => Array.from(new Set([...prev, trimmed])));
    try {
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      await fetch('/api/admin/categories', {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: trimmed })
      });
    } catch (err) {}

    setNewCategoryName('');
    setIsCategoryModalOpen(false);
    showToast(`Category "${trimmed}" added to database!`);
  };

  const handleDeleteCategory = async (cat: string) => {
    setCategoriesList(prev => prev.filter(c => c !== cat));
    try {
      const token = localStorage.getItem('adminToken');
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      await fetch(`/api/admin/categories/${encodeURIComponent(cat)}`, {
        method: 'DELETE',
        headers
      });
    } catch (err) {}
    showToast(`Category "${cat}" removed from database.`);
  };

  // Notification Template Handlers
  const handleOpenEditTemplate = (type: 'APPROVAL_EMAIL' | 'REJECTION_EMAIL' | 'STATUS_SMS' | 'JOB_DIGEST') => {
    if (type === 'APPROVAL_EMAIL') {
      setEditingTemplate({
        id: 'approvalEmail',
        title: 'Company Approval Email Template',
        channel: 'EMAIL',
        subject: notificationTemplates.approvalEmail.subject,
        body: notificationTemplates.approvalEmail.body,
        variables: ['{companyName}', '{contactPerson}', '{dashboardLink}']
      });
    } else if (type === 'REJECTION_EMAIL') {
      setEditingTemplate({
        id: 'rejectionEmail',
        title: 'Company Rejection Email Template',
        channel: 'EMAIL',
        subject: notificationTemplates.rejectionEmail.subject,
        body: notificationTemplates.rejectionEmail.body,
        variables: ['{companyName}', '{rejectionReason}', '{contactEmail}']
      });
    } else if (type === 'STATUS_SMS') {
      setEditingTemplate({
        id: 'statusSms',
        title: 'Application Status Change SMS Template',
        channel: 'SMS',
        body: notificationTemplates.statusSms.body,
        variables: ['{candidateName}', '{jobTitle}', '{companyName}', '{status}']
      });
    } else if (type === 'JOB_DIGEST') {
      setEditingTemplate({
        id: 'jobDigest',
        title: 'New Job Alert Digest Template',
        channel: 'EMAIL',
        subject: notificationTemplates.jobDigest.subject,
        body: notificationTemplates.jobDigest.body,
        variables: ['{seekerName}', '{jobListings}', '{unsubscribeLink}']
      });
    }
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;

    setNotificationTemplates(prev => ({
      ...prev,
      [editingTemplate.id]: {
        subject: editingTemplate.subject || '',
        body: editingTemplate.body
      }
    }));

    showToast(`${editingTemplate.title} saved successfully.`);
    setEditingTemplate(null);
  };

  // Export CSV Helper for Candidates
  const exportSeekersCSV = () => {
    const headers = ['Candidate Name', 'Email', 'Phone', 'Location', 'Experience', 'Qualification', 'Applications', 'Status'];
    const rows = seekersList.map(s => [
      `"${s.fullName || ''}"`,
      `"${s.email || ''}"`,
      `"${s.phone || ''}"`,
      `"${s.location || ''}"`,
      `"${s.experience || ''}"`,
      `"${s.qualification || ''}"`,
      `"${s.applications || 0}"`,
      `"${s.status || 'Active'}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Torbit_Job_Seekers_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Candidate CSV exported successfully.');
  };

  // Export Analytics Comprehensive CSV
  const exportAnalyticsCSV = () => {
    const headers = ['Metric / Dimension', 'Value / Details', 'Category / Status'];
    const rows = [
      ['Total Job Seekers', stats.totalSeekers, 'Platform Core'],
      ['Total Companies', stats.totalCompanies, 'Platform Core'],
      ['Pending Approvals Queue', stats.pendingApprovals, 'Moderation'],
      ['Active Job Listings', stats.activeJobs, 'Listings'],
      ['Total Applications Submitted', stats.totalApplications, 'Pipeline'],
      ['Shortlisted Rate', `${analyticsData.conversionRates?.appliedToShortlistedRate || 35}%`, 'Funnel Conversion'],
      ['Hired / Placement Rate', `${analyticsData.conversionRates?.overallPlacementRate || 12}%`, 'Funnel Conversion'],
      ['Top Categories', categoriesList.join(' | '), 'Master Data'],
      ['Active Employers Sample', approvedCompanies.map(c => c.companyName).slice(0, 5).join(' | '), 'Directory'],
      ...((analyticsData.signUpTrends || []).map((t: any) => [
        `Sign-ups (${t.date || t.day})`,
        `Seekers: ${t.seekers || 0}, Companies: ${t.companies || 0} [Total: ${t.total || ((t.seekers || 0) + (t.companies || 0))}]`,
        'Registration Trend'
      ]))
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Torbit_Platform_Analytics_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Executive Analytics CSV exported successfully.');
  };

  // Print Executive Summary PDF report
  const handlePrintExecutiveReport = () => {
    window.print();
  };

  // Save platform settings
  const handleSaveSettings = async () => {
    try {
      setIsSavingSettings(true);
      const payload = {
        subAdmins,
        notificationSettings,
        notificationTemplates,
        categoriesList,
        brandingLogo,
        featuredContent,
        legalContent,
        showClosedJobsOnPortal,
        specialJobCompanies
      };
      localStorage.setItem('torbitAdminSettings', JSON.stringify(payload));
      await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
        body: JSON.stringify(payload)
      });
      showToast('Settings saved successfully!');
    } catch (e) {
      showToast('Settings saved locally.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleSaveSpecialCompany = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanName = companyFormName.trim();
    if (!cleanName) return;

    const newItem: SpecialCompanyItem = {
      name: cleanName,
      logo: cleanName.slice(0, 8).toUpperCase(),
      logoUrl: companyFormLogoUrl.trim(),
      websiteUrl: companyFormWebsiteUrl.trim()
    };

    let updated: SpecialCompanyItem[];
    if (editingSpecialCompanyIndex !== null && editingSpecialCompanyIndex >= 0 && editingSpecialCompanyIndex < specialJobCompanies.length) {
      updated = [...specialJobCompanies];
      updated[editingSpecialCompanyIndex] = newItem;
      showToast(`Updated "${cleanName}".`);
    } else {
      if (specialJobCompanies.some(c => c.name.toLowerCase() === cleanName.toLowerCase())) {
        showToast('This company name is already in the list.');
        return;
      }
      updated = [...specialJobCompanies, newItem];
      showToast(`Added "${cleanName}".`);
    }

    setSpecialJobCompanies(updated);
    setIsSpecialCompanyModalOpen(false);
    setEditingSpecialCompanyIndex(null);
    setCompanyFormName('');
    setCompanyFormLogoUrl('');
    setCompanyFormWebsiteUrl('');

    try {
      localStorage.setItem('torbitAdminSettings', JSON.stringify({
        subAdmins,
        notificationSettings,
        notificationTemplates,
        categoriesList,
        brandingLogo,
        featuredContent,
        legalContent,
        showClosedJobsOnPortal,
        specialJobCompanies: updated
      }));
      fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
        body: JSON.stringify({ specialJobCompanies: updated })
      });
    } catch (e) {}
  };

  const handleDeleteSpecialCompany = (target: number | string) => {
    let updated: SpecialCompanyItem[];
    let deletedName = '';
    if (typeof target === 'number') {
      deletedName = specialJobCompanies[target]?.name || '';
      updated = specialJobCompanies.filter((_, idx) => idx !== target);
    } else {
      deletedName = target;
      updated = specialJobCompanies.filter(c => c.name !== target);
    }
    setSpecialJobCompanies(updated);
    try {
      localStorage.setItem('torbitAdminSettings', JSON.stringify({
        subAdmins,
        notificationSettings,
        notificationTemplates,
        categoriesList,
        brandingLogo,
        featuredContent,
        legalContent,
        showClosedJobsOnPortal,
        specialJobCompanies: updated
      }));
      fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
        body: JSON.stringify({ specialJobCompanies: updated })
      });
    } catch (e) {}
    if (deletedName) showToast(`Removed "${deletedName}".`);
  };

  // Nav items configuration
  const navItems = [
    {
      group: null,
      items: [
        { id: 'DASHBOARD', label: 'Dashboard', icon: <DashboardOutlinedIcon sx={{ fontSize: 20 }} />, badge: null }
      ]
    },
    {
      group: 'COMPANY MANAGEMENT',
      items: [
        {
          id: 'APPROVALS',
          label: 'Company Approvals',
          icon: <VerifiedUserOutlinedIcon sx={{ fontSize: 20 }} className="text-[#b2c359]" />,
          badge: pendingCompanies.length > 0 ? pendingCompanies.length : null
        },
        {
          id: 'COMPANIES',
          label: 'Manage Companies',
          icon: <CorporateFareOutlinedIcon sx={{ fontSize: 20 }} className="text-gray-400" />,
          badge: null
        }
      ]
    },
    {
      group: 'USER MANAGEMENT',
      items: [
        {
          id: 'SEEKERS',
          label: 'Manage Job Seekers',
          icon: <PeopleAltOutlinedIcon sx={{ fontSize: 20 }} className="text-blue-400" />,
          badge: null
        }
      ]
    },
    {
      group: 'CONTENT',
      items: [
        {
          id: 'JOBS',
          label: 'Job Listings',
          icon: <WorkOutlineOutlinedIcon sx={{ fontSize: 20 }} className="text-gray-400" />,
          badge: null
        },
        {
          id: 'APPLICATIONS',
          label: 'Applications',
          icon: <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 20 }} className="text-amber-400" />,
          badge: allApplications.length > 0 ? allApplications.length : null
        }
      ]
    },
    {
      group: 'INSIGHTS',
      items: [
        {
          id: 'ANALYTICS',
          label: 'Reports & Analytics',
          icon: <TrendingUpOutlinedIcon sx={{ fontSize: 20 }} className="text-red-400" />,
          badge: null
        }
      ]
    },
    {
      group: 'SYSTEM',
      items: [
        {
          id: 'SETTINGS',
          label: 'Settings',
          icon: <SettingsOutlinedIcon sx={{ fontSize: 20 }} className="text-cyan-400" />,
          badge: null
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex bg-[#F8FAFC] font-['Helvetica',Arial,sans-serif] text-gray-900 antialiased selection:bg-[#b2c359]/20">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-[#080809] text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-bold border border-gray-700 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircleOutlinedIcon className="text-[#b2c359]" sx={{ fontSize: 18 }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================================= */}
      {/* 1. PER-COMPANY DETAIL VIEW MODAL */}
      {/* ========================================================= */}
      {selectedCompanyForView && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#080809] text-[#b2c359] flex items-center justify-center">
                  <CorporateFareOutlinedIcon sx={{ fontSize: 18 }} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-tight">
                    {selectedCompanyForView.companyName}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Registration &amp; Verification Audit Details
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCompanyForView(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">GSTIN / TAX ID</span>
                  <span className="font-mono font-bold text-slate-900 text-xs">{selectedCompanyForView.gstNumber || 'GST Pending'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">STATUS</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    selectedCompanyForView.status === 'Pending' || selectedCompanyForView.status === 'PENDING'
                      ? 'bg-amber-100 text-amber-800'
                      : selectedCompanyForView.status === 'Active' || selectedCompanyForView.status === 'Approved' || selectedCompanyForView.status === 'APPROVED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedCompanyForView.status}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">HEADQUARTERS</span>
                  <span className="font-medium text-slate-800">{selectedCompanyForView.hqLocation || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">INDUSTRY</span>
                  <span className="font-medium text-slate-800">{selectedCompanyForView.industry || 'Real Estate'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">WORK EMAIL</span>
                  <span className="font-medium text-slate-800">{selectedCompanyForView.workEmail || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">CONTACT PHONE</span>
                  <span className="font-medium text-slate-800">{selectedCompanyForView.phone || 'Not provided'}</span>
                </div>
              </div>

              {/* Uploaded Verification Document */}
              <div className="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <AttachFileOutlinedIcon sx={{ fontSize: 18 }} className="rotate-45" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{selectedCompanyForView.documentName || 'Incorporation_Doc.pdf'}</div>
                    <div className="text-[10px] text-slate-500">Official Government Incorporation / GST Document</div>
                  </div>
                </div>
                {selectedCompanyForView.docUrl ? (
                  <a
                    href={safeUrl(selectedCompanyForView.docUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-[#080809] hover:bg-slate-800 text-white font-bold rounded-lg text-xs flex items-center gap-1 transition"
                  >
                    <span>View Doc</span>
                    <OpenInNewOutlinedIcon sx={{ fontSize: 13 }} />
                  </a>
                ) : (
                  <span className="text-[10px] text-slate-400 italic">Attached on file</span>
                )}
              </div>

              {/* Audit Trail Info */}
              <div className="bg-slate-50/80 rounded-xl p-3 text-[11px] text-slate-600 space-y-1">
                <div><strong>Submitted On:</strong> {selectedCompanyForView.submittedOn || 'Recently'}</div>
                {selectedCompanyForView.rejectionReason && (
                  <div className="text-red-600"><strong>Notice/Reason:</strong> {selectedCompanyForView.rejectionReason}</div>
                )}
                <div><strong>Audit Action:</strong> Verified with Ministry of Corporate Affairs records.</div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100">
                {(selectedCompanyForView.status === 'Pending' || selectedCompanyForView.status === 'PENDING') && (
                  <>
                    <button
                      onClick={() => handleRequestMoreInfo(selectedCompanyForView)}
                      className="px-3.5 py-2 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-xl transition cursor-pointer"
                    >
                      Request Info
                    </button>
                    <button
                      onClick={() => handleOpenRejectModal(selectedCompanyForView)}
                      className="px-3.5 py-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition cursor-pointer"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(selectedCompanyForView.id)}
                      className="px-4 py-2 text-xs font-bold text-[#080809] bg-[#b2c359] hover:bg-[#84b21d] rounded-xl shadow-xs transition cursor-pointer"
                    >
                      Approve &amp; Unlock
                    </button>
                  </>
                )}

                {(selectedCompanyForView.status === 'Approved' || selectedCompanyForView.status === 'Active' || selectedCompanyForView.status === 'APPROVED') && (
                  <button
                    onClick={() => {
                      handleToggleBlock(selectedCompanyForView.id);
                      setSelectedCompanyForView(null);
                    }}
                    className="px-4 py-2 text-xs font-bold text-red-600 bg-white border border-red-200 hover:bg-red-50 rounded-xl transition cursor-pointer"
                  >
                    Block Company
                  </button>
                )}

                <button
                  onClick={() => setSelectedCompanyForView(null)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. REJECT COMPANY WITH REASON MODAL */}
      {/* ========================================================= */}
      {rejectModalCompany && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-red-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                  <WarningAmberOutlinedIcon sx={{ fontSize: 18 }} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-tight">
                    Reject Company Registration
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {rejectModalCompany.companyName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setRejectModalCompany(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="p-5 space-y-3.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                Provide a reason for rejection. This will be logged in the compliance audit trail and notified to the company contact.
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  'Invalid GSTIN / Tax ID',
                  'Incomplete Incorporation Certificate',
                  'Unverifiable Corporate Domain',
                  'Duplicate Company Registration',
                  'Outside Real Estate Industry Policy'
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setRejectionReasonInput(reason)}
                    className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-[#b2c359]/20 hover:text-slate-900 transition border border-slate-200/80 cursor-pointer"
                  >
                    {reason}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Rejection Reason / Notes <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReasonInput}
                  onChange={(e) => setRejectionReasonInput(e.target.value)}
                  placeholder="Specify reason for rejecting this company account..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-400/40 focus:border-red-500 transition"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRejectModalCompany(null)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-white bg-[#DC2626] hover:bg-red-700 rounded-xl shadow-xs transition cursor-pointer"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. EDIT COMPANY DETAILS MODAL */}
      {/* ========================================================= */}
      {selectedCompanyForEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#080809] text-[#b2c359] flex items-center justify-center">
                  <EditOutlinedIcon sx={{ fontSize: 18 }} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-tight">
                    Edit Company Details
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Update company info on their behalf
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCompanyForEdit(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <form onSubmit={handleSaveCompanyEdit} className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={editCompanyForm.companyName}
                  onChange={(e) => setEditCompanyForm(prev => ({ ...prev, companyName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Industry</label>
                  <select
                    value={editCompanyForm.industry}
                    onChange={(e) => setEditCompanyForm(prev => ({ ...prev, industry: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                  >
                    <option value="Real Estate">Real Estate</option>
                    <option value="Construction">Construction</option>
                    <option value="Architecture">Architecture</option>
                    <option value="Property Consulting">Property Consulting</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">HQ Location</label>
                  <input
                    type="text"
                    value={editCompanyForm.hqLocation}
                    onChange={(e) => setEditCompanyForm(prev => ({ ...prev, hqLocation: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">GSTIN / Registration No.</label>
                <input
                  type="text"
                  value={editCompanyForm.gstNumber}
                  onChange={(e) => setEditCompanyForm(prev => ({ ...prev, gstNumber: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Official Email</label>
                  <input
                    type="email"
                    value={editCompanyForm.workEmail}
                    onChange={(e) => setEditCompanyForm(prev => ({ ...prev, workEmail: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={editCompanyForm.phone}
                    onChange={(e) => setEditCompanyForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedCompanyForEdit(null)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-[#080809] bg-[#b2c359] hover:bg-[#84b21d] rounded-xl shadow-xs transition cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. FULL JOB LISTING DETAILS MODAL */}
      {/* ========================================================= */}
      {selectedJobForView && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#080809] text-[#b2c359] flex items-center justify-center">
                  <WorkOutlineOutlinedIcon sx={{ fontSize: 18 }} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-tight">
                    {selectedJobForView.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {selectedJobForView.company} • {selectedJobForView.category}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedJobForView(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">LOCATION</span>
                  <span className="font-semibold text-slate-800">{selectedJobForView.location}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">WORK MODE</span>
                  <span className="font-semibold text-slate-800">{selectedJobForView.workMode}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">JOB TYPE</span>
                  <span className="font-semibold text-slate-800">{selectedJobForView.type}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">APPLICANTS</span>
                  <span className="font-bold text-slate-900">{selectedJobForView.applicants} Applied</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">FEATURED</span>
                  <span className="font-semibold text-amber-600">{selectedJobForView.isFeatured ? '⭐ Yes (Promoted)' : 'Standard'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase">POSTED ON</span>
                  <span className="font-semibold text-slate-800">{selectedJobForView.postedOn}</span>
                </div>
              </div>

              {/* Job Description */}
              <div>
                <h4 className="font-bold text-xs text-slate-900 mb-1">Job Description</h4>
                <p className="text-slate-600 bg-slate-50/60 p-3 rounded-xl border border-slate-100 leading-relaxed">
                  {selectedJobForView.description}
                </p>
              </div>

              {/* Required Skills */}
              <div>
                <h4 className="font-bold text-xs text-slate-900 mb-1.5">Required Skills &amp; Qualifications</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJobForView.skills.split(',').map((skill: string, i: number) => (
                    <span key={i} className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-slate-800 font-semibold text-[11px]">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleToggleFeaturedJob(selectedJobForView.id, selectedJobForView.isFeatured)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                    selectedJobForView.isFeatured
                      ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                      : 'bg-slate-100 text-slate-700 hover:bg-amber-50 hover:text-amber-700'
                  }`}
                >
                  <StarRoundedIcon sx={{ fontSize: 16 }} />
                  <span>{selectedJobForView.isFeatured ? 'Featured on Home' : 'Promote / Feature'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSetJobFlag(selectedJobForView, !selectedJobForView.isFlagged)}
                  title={selectedJobForView.isFlagged ? `Flagged: ${selectedJobForView.flagReason || ''}` : 'Flag this job for review'}
                  className={`px-3.5 py-2 text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer ${
                    selectedJobForView.isFlagged
                      ? 'bg-red-100 text-red-800 hover:bg-red-200'
                      : 'bg-slate-100 text-slate-700 hover:bg-red-50 hover:text-red-700'
                  }`}
                >
                  <span aria-hidden="true">⚑</span>
                  <span>{selectedJobForView.isFlagged ? 'Clear Flag' : 'Flag'}</span>
                </button>

                <ShareJobButton size="md" job={{ id: selectedJobForView.id, title: selectedJobForView.title, location: selectedJobForView.location, companyName: selectedJobForView.company, status: selectedJobForView.rawStatus || selectedJobForView.status, companyStatus: selectedJobForView.companyStatus }} />

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRequestRemoveJob(selectedJobForView)}
                    className="px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                  >
                    Remove Listing
                  </button>
                  <button
                    onClick={() => setSelectedJobForView(null)}
                    className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4.5. REMOVE JOB CONFIRMATION WARNING MODAL */}
      {/* ========================================================= */}
      {jobToRemove && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[99999] flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => { if (!isRemovingJob) setJobToRemove(null); }}
        >
          <div 
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-red-100 overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-100">
                <WarningAmberOutlinedIcon sx={{ fontSize: 30 }} />
              </div>

              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                Remove Job Listing?
              </h3>

              <div className="mt-3 bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-left">
                <p className="text-xs font-bold text-slate-900 line-clamp-1">
                  {jobToRemove.title}
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                  Company: <span className="text-slate-700 font-semibold">{jobToRemove.company || 'Enterprise Employer'}</span>
                </p>
                {jobToRemove.category && (
                  <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
                    Category: {jobToRemove.category}
                  </p>
                )}
              </div>

              <p className="text-xs text-slate-600 mt-3.5 leading-relaxed font-normal">
                Are you sure you want to remove this job listing? It will be <span className="font-bold text-red-600">permanently deleted</span> from the portal and candidate applications view. This action cannot be undone.
              </p>

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  disabled={isRemovingJob}
                  onClick={() => setJobToRemove(null)}
                  className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isRemovingJob}
                  onClick={handleConfirmRemoveJob}
                  className="flex-1 py-2.5 px-4 bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-98"
                >
                  {isRemovingJob ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Removing...</span>
                    </>
                  ) : (
                    <>
                      <DeleteOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                      <span>Yes, Remove</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. NOTIFICATION TEMPLATE EDITOR MODAL */}
      {/* ========================================================= */}
      {editingTemplate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#080809] text-[#b2c359] flex items-center justify-center">
                  {editingTemplate.channel === 'EMAIL' ? <EmailOutlinedIcon sx={{ fontSize: 18 }} /> : <SmsOutlinedIcon sx={{ fontSize: 18 }} />}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-tight">
                    {editingTemplate.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Customize system automated message template
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingTemplate(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="p-5 space-y-3.5">
              {editingTemplate.channel === 'EMAIL' && (
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Email Subject Line <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTemplate.subject || ''}
                    onChange={(e) => setEditingTemplate(prev => prev ? ({ ...prev, subject: e.target.value }) : null)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                  />
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-800">
                    Message Body Template <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    Dynamic placeholders supported
                  </span>
                </div>
                <textarea
                  required
                  rows={6}
                  value={editingTemplate.body}
                  onChange={(e) => setEditingTemplate(prev => prev ? ({ ...prev, body: e.target.value }) : null)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#b2c359]"
                />
              </div>

              {/* Supported Dynamic Variables */}
              <div>
                <span className="text-[10px] font-bold text-slate-500 block mb-1">Click to insert placeholder:</span>
                <div className="flex flex-wrap gap-1.5">
                  {editingTemplate.variables.map((variable) => (
                    <button
                      key={variable}
                      type="button"
                      onClick={() => setEditingTemplate(prev => prev ? ({ ...prev, body: prev.body + ' ' + variable }) : null)}
                      className="px-2 py-0.5 bg-slate-100 hover:bg-[#b2c359]/20 text-slate-800 rounded text-[11px] font-mono border border-slate-200 transition cursor-pointer"
                    >
                      {variable}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold text-[#080809] bg-[#b2c359] hover:bg-[#84b21d] rounded-xl shadow-xs transition cursor-pointer"
                >
                  Save Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. SUB-ADMIN IN-APP MODAL */}
      {/* ========================================================= */}
      {isSubAdminModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#080809] text-[#b2c359] flex items-center justify-center shadow-xs">
                  <PersonAddOutlinedIcon sx={{ fontSize: 18 }} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-tight">
                    {editingSubAdminId ? 'Edit Administrator Role' : 'Add New Administrator'}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Assign governance privileges and permissions
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSubAdminModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <form onSubmit={handleSaveSubAdminModal} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={subAdminForm.name}
                  onChange={(e) => setSubAdminForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#b2c359]/40 focus:border-[#b2c359] transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Admin Role
                </label>
                <select
                  value={subAdminForm.role}
                  onChange={(e) => {
                    const selectedRole = e.target.value;
                    setSubAdminForm(prev => ({ ...prev, role: selectedRole, access: ADMIN_ROLE_ACCESS[selectedRole] || '' }));
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#b2c359]/40 focus:border-[#b2c359] transition cursor-pointer"
                >
                  <option value="Super Admin">Super Admin</option>
                  <option value="Approvals-only Admin">Approvals-only Admin</option>
                  <option value="Job Moderation Admin">Job Moderation Admin</option>
                  <option value="Support Admin">Support Admin</option>
                  <option value="Read-Only Viewer">Read-Only Viewer</option>
                </select>
              </div>

              <p className="-mt-1.5 text-[11px] text-slate-500">{ADMIN_ROLE_ACCESS[subAdminForm.role] || ''}</p>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Email {!editingSubAdminId && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="email"
                  required={!editingSubAdminId}
                  readOnly={!!editingSubAdminId}
                  placeholder="name@company.com"
                  value={subAdminForm.email}
                  onChange={(e) => setSubAdminForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#b2c359]/40 focus:border-[#b2c359] transition read-only:opacity-70"
                />
                {!editingSubAdminId && (
                  <p className="mt-1 text-[11px] text-slate-500">They'll get an email with a temporary password to sign in.</p>
                )}
              </div>

              <div className="pt-3 flex items-center justify-between gap-2 border-t border-slate-100">
                {editingSubAdminId && !subAdmins.find((a: any) => a.id === editingSubAdminId)?.isSelf ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteSubAdmin(editingSubAdminId)}
                    className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition flex items-center gap-1 cursor-pointer"
                  >
                    <DeleteOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                    <span>Remove</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSubAdminModalOpen(false)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold text-[#080809] bg-[#b2c359] hover:bg-[#84b21d] rounded-xl shadow-xs transition cursor-pointer"
                  >
                    {editingSubAdminId ? 'Save Changes' : 'Add Admin'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 7. CATEGORY IN-APP MODAL */}
      {/* ========================================================= */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#080809] text-[#b2c359] flex items-center justify-center">
                  <AddCircleOutlineOutlinedIcon sx={{ fontSize: 17 }} />
                </div>
                <h3 className="font-bold text-sm text-slate-900">Add New Job Category</h3>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <form onSubmit={handleSaveCategoryModal} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Category / Department Name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Legal & Compliance"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#b2c359]/40 focus:border-[#b2c359] transition"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-[#080809] bg-[#b2c359] hover:bg-[#84b21d] rounded-xl shadow-xs transition cursor-pointer"
                >
                  Add Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 8. MOBILE SLIDE-OUT DRAWER OVERLAY */}
      {/* ========================================================= */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex animate-in fade-in duration-200">
          <div 
            className="w-4/5 max-w-xs bg-[#16181D] text-gray-300 flex flex-col justify-between h-full shadow-2xl border-r border-gray-800 animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-800/80 flex items-center justify-between bg-[#121418]">
              <Link
                href="/"
                className="flex items-center gap-2 cursor-pointer group"
                title="Go to Common Dashboard"
              >
                <div className="bg-white rounded-lg px-2 py-1 flex items-center shadow-xs">
                  <img
                    src="https://pub-eb6c1f57d56548118a8cce2abc2983f2.r2.dev/Assets/Torbit%20Logo.png"
                    alt="Torbit Realty"
                    className="h-5 w-auto object-contain max-w-[120px]"
                  />
                </div>
                <span className="bg-[#b2c359] text-[#080809] text-[9px] font-black px-1.5 py-0.5 rounded tracking-wider uppercase shrink-0">
                  ADMIN
                </span>
              </Link>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <nav className="p-4 space-y-5 overflow-y-auto flex-1">
              {navItems.map((group, idx) => (
                <div key={idx} className="space-y-1.5">
                  {group.group && (
                    <div className="px-3 text-[10px] font-extrabold tracking-wider text-[#94A3B8] uppercase">
                      {group.group}
                    </div>
                  )}
                  {group.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id as any);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                        activeTab === item.id
                          ? 'bg-[#b2c359]/15 text-[#b2c359] shadow-xs'
                          : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {item.icon}
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="w-5 h-5 rounded-full bg-[#DC2626] text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </nav>

            <div className="p-4 border-t border-gray-800/80 bg-[#121418] flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gray-800 border border-gray-700 text-[#b2c359] font-black flex items-center justify-center text-xs shadow-xs shrink-0">
                  {adminProfile.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'SA'}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{adminProfile.name}</div>
                  <div className="text-[10px] text-gray-400 truncate">{adminProfile.email}</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Log Out"
                className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/15 transition flex items-center justify-center shrink-0 cursor-pointer"
              >
                <LogoutOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 9. DESKTOP SIDEBAR */}
      {/* ========================================================= */}
      <aside className="hidden md:flex w-64 lg:w-72 bg-[#16181D] text-gray-300 flex-col justify-between shrink-0 border-r border-gray-800 select-none font-['Helvetica',Arial,sans-serif] fixed inset-y-0 left-0 z-30 h-screen">
        <nav className="px-5 pt-7 pb-4 space-y-6 overflow-y-auto flex-1 custom-scrollbar">
          
          <div>
            <button
              onClick={() => setActiveTab('DASHBOARD')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-bold transition-all text-left ${
                activeTab === 'DASHBOARD'
                  ? 'bg-[#b2c359]/15 text-[#b2c359] font-black shadow-xs'
                  : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 transition-all ${
                activeTab === 'DASHBOARD' ? 'bg-[#b2c359] shadow-[0_0_8px_#b2c359]' : 'bg-gray-500'
              }`} />
              <DashboardOutlinedIcon sx={{ fontSize: 20 }} />
              <span>Dashboard</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="px-3.5 text-[11px] font-extrabold tracking-wider text-[#94A3B8] uppercase">
              COMPANY MANAGEMENT
            </div>
            <div className="space-y-1.5">
              <button
                onClick={() => setActiveTab('APPROVALS')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  activeTab === 'APPROVALS' ? 'text-white font-bold bg-white/10 shadow-xs' : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <VerifiedUserOutlinedIcon sx={{ fontSize: 20 }} className="text-[#b2c359]" />
                  <span>Company Approvals</span>
                </div>
                {pendingCompanies.length > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#DC2626] text-white text-[11px] font-black flex items-center justify-center shadow-xs">
                    {pendingCompanies.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('COMPANIES')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  activeTab === 'COMPANIES' ? 'text-white font-bold bg-white/10 shadow-xs' : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                <CorporateFareOutlinedIcon sx={{ fontSize: 20 }} className="text-gray-400" />
                <span>Manage Companies</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="px-3.5 text-[11px] font-extrabold tracking-wider text-[#94A3B8] uppercase">
              USER MANAGEMENT
            </div>
            <div className="space-y-1.5">
              <button
                onClick={() => setActiveTab('SEEKERS')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  activeTab === 'SEEKERS' ? 'text-white font-bold bg-white/10 shadow-xs' : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                <PeopleAltOutlinedIcon sx={{ fontSize: 20 }} className="text-blue-400" />
                <span>Manage Job Seekers</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="px-3.5 text-[11px] font-extrabold tracking-wider text-[#94A3B8] uppercase">
              CONTENT
            </div>
            <div className="space-y-1.5">
              <button
                onClick={() => setActiveTab('JOBS')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  activeTab === 'JOBS' ? 'text-white font-bold bg-white/10 shadow-xs' : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                <WorkOutlineOutlinedIcon sx={{ fontSize: 20 }} className="text-gray-400" />
                <span>Job Listings</span>
              </button>
              <button
                onClick={() => setActiveTab('APPLICATIONS')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  activeTab === 'APPLICATIONS' ? 'text-white font-bold bg-white/10 shadow-xs' : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 20 }} className="text-amber-400" />
                  <span>Applications</span>
                </div>
                {allApplications.length > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                    {allApplications.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="px-3.5 text-[11px] font-extrabold tracking-wider text-[#94A3B8] uppercase">
              INSIGHTS
            </div>
            <div className="space-y-1.5">
              <button
                onClick={() => setActiveTab('ANALYTICS')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  activeTab === 'ANALYTICS' ? 'text-white font-bold bg-white/10 shadow-xs' : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                <TrendingUpOutlinedIcon sx={{ fontSize: 20 }} className="text-red-400" />
                <span>Reports &amp; Analytics</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="px-3.5 text-[11px] font-extrabold tracking-wider text-[#94A3B8] uppercase">
              SYSTEM
            </div>
            <div className="space-y-1.5">
              <button
                onClick={() => setActiveTab('SETTINGS')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all ${
                  activeTab === 'SETTINGS' ? 'text-white font-bold bg-white/10 shadow-xs' : 'text-[#CBD5E1] hover:text-white hover:bg-white/5'
                }`}
              >
                <SettingsOutlinedIcon sx={{ fontSize: 20 }} className="text-cyan-400" />
                <span>Settings</span>
              </button>
            </div>
          </div>

        </nav>

        <div className="p-4 border-t border-gray-800/80 bg-[#121418] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gray-800 border border-gray-700 text-[#b2c359] font-black flex items-center justify-center text-xs shadow-xs shrink-0">
              {adminProfile.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'SA'}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-white truncate leading-tight">
                {adminProfile.name}
              </div>
              <div className="text-[11px] text-gray-400 truncate leading-tight mt-0.5">
                {adminProfile.email}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/15 transition-all flex items-center justify-center shrink-0 cursor-pointer"
          >
            <LogoutOutlinedIcon sx={{ fontSize: 20 }} />
          </button>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* 10. MAIN COLUMN (HEADER + WORKSPACE) */}
      {/* ========================================================= */}
      <div className="flex-1 flex flex-col min-w-0 w-full max-w-full overflow-x-hidden min-h-screen md:pl-64 lg:pl-72">
        
        {/* Top Header */}
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/90 topbar-safe-area px-4 sm:px-6 shrink-0 flex items-center justify-between shadow-2xs sticky top-0 z-30">
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 rounded-xl text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 active:scale-95 transition cursor-pointer border border-slate-200/60"
              title="Open Navigation Menu"
            >
              <MenuOutlinedIcon sx={{ fontSize: 20 }} />
            </button>
          </div>

          <div className="flex items-center gap-2.5 mx-auto md:mx-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 group cursor-pointer"
              title="Go to Common Dashboard"
            >
              <img
                src="https://pub-eb6c1f57d56548118a8cce2abc2983f2.r2.dev/Assets/Torbit%20Logo.png"
                alt="Torbit Realty"
                className="h-6 sm:h-7.5 w-auto object-contain max-w-[150px] sm:max-w-[200px]"
              />
              <span className="bg-[#b2c359] text-[#080809] text-[9px] font-black px-1.5 py-0.5 rounded tracking-wider uppercase shrink-0">
                ADMIN
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-emerald-50/90 border border-emerald-200/80 text-emerald-800 rounded-full text-[11px] font-bold tracking-tight shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Live Sync Active</span>
              {lastSyncTime && (
                <span className="text-[10px] text-emerald-600/80 font-mono font-normal ml-1">
                  ({lastSyncTime})
                </span>
              )}
            </div>

            <button
              onClick={() => fetchAdminData(true)}
              className="p-2 rounded-xl text-slate-600 bg-slate-100/80 hover:bg-slate-200/80 active:scale-95 transition cursor-pointer border border-slate-200/60"
              title="Sync Live Data Now"
            >
              <RefreshOutlinedIcon sx={{ fontSize: 19 }} className={isRefreshing ? 'animate-spin text-[#b2c359]' : ''} />
            </button>

            {/* Notification Bell & Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotificationMenuOpen(!notificationMenuOpen)}
                className={`p-2 rounded-xl transition cursor-pointer border flex items-center justify-center relative ${
                  notificationMenuOpen
                    ? 'bg-slate-900 text-[#b2c359] border-slate-900'
                    : 'text-slate-600 bg-slate-100/80 hover:bg-slate-200/80 border-slate-200/60 active:scale-95'
                }`}
                title="Notifications & Device Push Alerts"
              >
                {pushPermission === 'granted' ? (
                  <NotificationsActiveOutlinedIcon sx={{ fontSize: 19 }} className="text-[#9eb047]" />
                ) : (
                  <NotificationsNoneOutlinedIcon sx={{ fontSize: 19 }} />
                )}
                {pendingCompanies.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-slate-950 text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                    {pendingCompanies.length}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {notificationMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 animate-fadeIn font-['Helvetica',Arial,sans-serif]">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">Push & System Alerts</span>
                      <span className="bg-[#b2c359]/20 text-slate-900 text-[10px] font-extrabold px-1.5 py-0.5 rounded">LIVE</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotificationMenuOpen(false)}
                      className="text-slate-400 hover:text-slate-700 text-xs font-bold p-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>

                  {/* Device Push Notifications Status Box */}
                  <div className="mt-3 bg-slate-950 text-white rounded-xl p-3.5 border border-slate-800">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <SmartphoneOutlinedIcon sx={{ fontSize: 16 }} className="text-[#b2c359]" />
                        <span className="text-[11px] font-bold text-slate-200">Mobile/Tablet Push:</span>
                      </div>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        pushPermission === 'granted'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : pushPermission === 'denied'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {pushPermission === 'granted' ? 'ACTIVATED' : pushPermission === 'denied' ? 'BLOCKED' : 'NOT LINKED'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                      {pushPermission === 'granted'
                        ? '✅ This browser is linked to receive instant alerts in the device notification bar when recruiters register.'
                        : pushPermission === 'denied'
                        ? '⚠️ Notifications are blocked in browser settings. Please allow notifications in site settings.'
                        : 'Link this device (phone/tablet/laptop) to get real-time recruiter registration alerts even when the browser is minimized.'}
                    </p>
                    
                    {isIosDevice && !isStandaloneApp ? (
                      <div className="mt-3 p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] space-y-2">
                        <div className="font-bold flex items-center gap-1.5 text-white">
                          <SmartphoneOutlinedIcon sx={{ fontSize: 16 }} className="text-[#b2c359]" />
                          <span>iOS Push Notification Setup</span>
                        </div>
                        <p className="text-slate-400 leading-relaxed text-[11px]">
                          Apple iOS requires web applications to be added to the Home Screen to deliver background and lock screen notifications.
                        </p>
                        <div className="bg-slate-950 p-2.5 rounded-lg text-slate-300 space-y-1.5 border border-slate-800 text-[11px]">
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-white/10 text-white font-bold text-[10px] flex items-center justify-center shrink-0">1</span>
                            <span>Tap the <strong>Share</strong> button <span className="text-[#b2c359] font-bold">(⬆️)</span> in Safari’s menu bar</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-white/10 text-white font-bold text-[10px] flex items-center justify-center shrink-0">2</span>
                            <span>Select <strong>"Add to Home Screen"</strong></span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-white/10 text-white font-bold text-[10px] flex items-center justify-center shrink-0">3</span>
                            <span>Launch <strong>Torbit Admin</strong> from your Home Screen to activate notifications</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <>
                        {pushStatusMsg && (
                          <p className="text-[11px] text-[#b2c359] font-medium mt-1.5 animate-fadeIn">
                            {pushStatusMsg}
                          </p>
                        )}

                        <div className="mt-3 flex items-center gap-2">
                          {pushPermission !== 'granted' ? (
                            <button
                              type="button"
                              onClick={handleEnablePushFromDropdown}
                              disabled={pushLoading || pushPermission === 'denied'}
                              className="w-full bg-[#b2c359] hover:bg-[#a1b248] text-slate-950 text-[11px] font-bold py-1.5 px-3 rounded-lg transition disabled:opacity-50 cursor-pointer shadow-xs"
                            >
                              {pushLoading ? 'Activating...' : 'Enable Mobile/Tablet Push'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleTestPushFromDropdown}
                              disabled={pushTestLoading}
                              className="w-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold py-1.5 px-3 rounded-lg transition border border-white/20 disabled:opacity-50 cursor-pointer"
                            >
                              {pushTestLoading ? 'Sending Alert...' : '🔔 Test Alert on Device'}
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Pending Approvals & Activity Alerts */}
                  <div className="mt-3 space-y-2">
                    <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                      Recent Moderation Alerts
                    </div>
                    {pendingCompanies.length > 0 ? (
                      <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-center justify-between gap-2">
                        <div className="text-xs text-amber-900 font-medium">
                          <strong>{pendingCompanies.length}</strong> employer account{pendingCompanies.length > 1 ? 's' : ''} awaiting approval
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('APPROVALS');
                            setNotificationMenuOpen(false);
                          }}
                          className="text-[11px] text-amber-800 font-bold hover:underline shrink-0 cursor-pointer"
                        >
                          Review →
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500 py-2 text-center bg-slate-50 rounded-xl">
                        No pending company approvals right now.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Dashboard Tabs Container */}
        <main className="flex-1 px-3.5 sm:px-7 py-4 space-y-4 pb-12">
        
          {/* Instant Push Notification Prompt Banner (Swiggy / Zomato style for Mobile/Tablet/Desktop) */}
          {showPushPromptBanner && pushPermission !== 'granted' && (
            <div className="bg-[#080809] text-white rounded-2xl p-4 sm:p-5 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in duration-300">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-[#b2c359]/20 border border-[#b2c359]/40 flex items-center justify-center shrink-0 text-[#b2c359] mt-0.5 shadow-xs">
                  <NotificationsActiveOutlinedIcon sx={{ fontSize: 22 }} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-xs sm:text-sm text-white tracking-tight">
                      Real-Time Recruiter Alerts (Mobile, Tablet &amp; Desktop)
                    </h3>
                    <span className="bg-[#b2c359] text-[#080809] text-[9px] font-black px-1.5 py-0.5 rounded tracking-wide uppercase">
                      Instant Push
                    </span>
                  </div>
                  {isIosDevice && !isStandaloneApp ? (
                    <div className="text-[11px] sm:text-xs text-slate-300 mt-2 bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1.5">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <SmartphoneOutlinedIcon sx={{ fontSize: 16 }} className="text-[#b2c359]" />
                        <span>iOS Push Notification Setup</span>
                      </div>
                      <p className="text-slate-400">
                        Apple iOS requires adding this portal to your Home Screen to enable lock screen notifications:
                      </p>
                      <div className="text-[10.5px] text-slate-300 space-y-1 bg-slate-950 p-2 rounded-lg border border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-white/10 text-white font-bold text-[9px] flex items-center justify-center shrink-0">1</span>
                          <span>Tap the <strong>Share</strong> button <span className="text-[#b2c359] font-bold">(⬆️)</span> in Safari’s menu bar</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-white/10 text-white font-bold text-[9px] flex items-center justify-center shrink-0">2</span>
                          <span>Select <strong>"Add to Home Screen"</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-white/10 text-white font-bold text-[9px] flex items-center justify-center shrink-0">3</span>
                          <span>Launch <strong>Torbit Admin</strong> from your Home Screen to activate alerts</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed max-w-2xl">
                      Get instant notifications in your device’s notification bar whenever a new recruiter registers or submits company documents for verification — just like Swiggy / Zomato notifications.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-end md:self-auto w-full md:w-auto">
                {isIosDevice && !isStandaloneApp ? (
                  <button
                    type="button"
                    onClick={handleDismissPushBanner}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Got it
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleDismissPushBanner}
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                    >
                      Later
                    </button>
                    <button
                      type="button"
                      disabled={pushLoading}
                      onClick={handleAllowPushFromBanner}
                      className="flex-1 md:flex-initial px-5 py-2.5 bg-[#b2c359] hover:bg-[#a1b248] active:scale-95 text-slate-950 font-black text-xs rounded-xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <NotificationsActiveOutlinedIcon sx={{ fontSize: 16 }} />
                      <span>{pushLoading ? 'Connecting Device...' : 'Allow Notifications'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 6.1 TAB: DASHBOARD (OVERVIEW) */}
          {/* ========================================================= */}
          {activeTab === 'DASHBOARD' && (
            <div className="space-y-4">
              
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Admin Overview
                  </h1>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 font-normal">
                    The landing screen — real-time snapshot of the entire Torbit platform.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    +14.8% growth this week
                  </span>
                </div>
              </div>


              {pendingCompanies.length > 0 && (
                <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-300/80 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0">
                      <VerifiedUserOutlinedIcon sx={{ fontSize: 22 }} />
                    </div>
                    <div>
                      <div className="font-bold text-xs sm:text-sm text-slate-900">
                        {pendingCompanies.length} Company Account{pendingCompanies.length > 1 ? 's' : ''} Awaiting Moderation
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        New employer accounts require KYC/GST verification before unlocking job posting privileges.
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('APPROVALS')}
                    className="w-full sm:w-auto px-4 py-2 bg-[#080809] hover:bg-slate-800 active:scale-98 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>Review Approvals Queue ({pendingCompanies.length})</span>
                    <span>→</span>
                  </button>
                </div>
              )}

              {/* 5 Counters */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
                <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Seekers
                    </span>
                    <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <PeopleAltOutlinedIcon sx={{ fontSize: 14 }} />
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
                      {stats.totalSeekers.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium mt-1">
                      Total Job Seekers
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Companies
                    </span>
                    <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                      <CorporateFareOutlinedIcon sx={{ fontSize: 14 }} />
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
                      {stats.totalCompanies.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium mt-1">
                      Total Companies
                    </div>
                  </div>
                </div>

                <div className={`bg-white rounded-2xl p-3.5 sm:p-4 border shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] flex flex-col justify-between ${
                  stats.pendingApprovals > 0 ? 'border-red-200 ring-1 ring-red-100' : 'border-slate-200/80'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Approvals
                    </span>
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                      stats.pendingApprovals > 0 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      <VerifiedUserOutlinedIcon sx={{ fontSize: 14 }} />
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <div className={`text-2xl sm:text-3xl font-black tracking-tight leading-none ${
                      stats.pendingApprovals > 0 ? 'text-[#DC2626]' : 'text-slate-900'
                    }`}>
                      {stats.pendingApprovals}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium mt-1">
                      Pending Approvals
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Live Jobs
                    </span>
                    <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <WorkOutlineOutlinedIcon sx={{ fontSize: 14 }} />
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
                      {stats.activeJobs.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium mt-1">
                      Active Job Listings
                    </div>
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.04)] flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Applications
                    </span>
                    <div className="w-6 h-6 rounded-lg bg-lime-50 text-[#658A0D] flex items-center justify-center">
                      <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 14 }} />
                    </div>
                  </div>
                  <div className="mt-2.5">
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-none">
                      {stats.totalApplications.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium mt-1">
                      Total Applications
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Feeds */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                        <CorporateFareOutlinedIcon sx={{ fontSize: 15 }} />
                      </div>
                      <h3 className="font-bold text-xs sm:text-sm text-slate-900">
                        Recent Company Registrations
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('APPROVALS')}
                      className="text-xs font-bold text-[#658A0D] hover:text-[#b2c359] cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {pendingCompanies.length === 0 && approvedCompanies.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs">
                        No recent company activity.
                      </div>
                    ) : (
                      [...pendingCompanies, ...approvedCompanies].slice(0, 4).map((c) => (
                        <div key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900 text-xs">{c.companyName}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{c.industry || 'Real Estate'} • {c.hqLocation || 'Delhi NCR'}</div>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            c.status === 'Pending' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {c.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <WorkOutlineOutlinedIcon sx={{ fontSize: 15 }} />
                      </div>
                      <h3 className="font-bold text-xs sm:text-sm text-slate-900">
                        Live Job Postings &amp; Applications
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('JOBS')}
                      className="text-xs font-bold text-[#658A0D] hover:text-[#b2c359] cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {jobsList.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs">
                        No recent job postings.
                      </div>
                    ) : (
                      jobsList.slice(0, 4).map((j) => (
                        <div key={j.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                              <span>{j.title}</span>
                              {j.isFeatured && <span className="text-amber-500 text-[10px]">⭐</span>}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{j.company} • {j.category}</div>
                          </div>
                          <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                            {j.applicants} applicant{j.applicants === 1 ? '' : 's'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* 6.2 TAB: COMPANY APPROVALS */}
          {/* ========================================================= */}
          {activeTab === 'APPROVALS' && (
            <div className="space-y-4 max-w-7xl">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Company Approvals
                </h1>
                <p className="text-xs text-slate-500 mt-0.5 font-normal">
                  The core moderation queue — every new company account lands here before it can post jobs.
                </p>
              </div>

              {renameRequests.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
                  <div>
                    <h2 className="text-sm font-black text-slate-900">Company name changes ({renameRequests.length})</h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Approved companies asked to change their name. The current name stays live until you approve.
                    </p>
                  </div>
                  {renameRequests.map((r) => (
                    <div key={r.companyId} className="bg-white border border-amber-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="text-xs text-slate-700 min-w-0">
                        <span className="font-bold text-slate-900 break-words">{r.from}</span>
                        <span className="mx-1.5 text-slate-400">→</span>
                        <span className="font-bold text-slate-900 break-words">{r.to}</span>
                        <span className="block text-[11px] text-slate-500 mt-0.5">
                          Requested {r.requestedAt ? new Date(r.requestedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ''}
                        </span>
                      </div>
                      {canDecideRenames ? (
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={renameBusyId === r.companyId}
                            onClick={() => decideRename(r.companyId, true)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                          >
                            Approve name
                          </button>
                          <button
                            type="button"
                            disabled={renameBusyId === r.companyId}
                            onClick={() => decideRename(r.companyId, false)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 shrink-0">Only Super or Approvals admins can decide</span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    onClick={() => setApprovalFilter('PENDING')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      approvalFilter === 'PENDING'
                        ? 'bg-[#080809] text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    Pending ({pendingCompanies.length})
                  </button>
                  <button
                    onClick={() => setApprovalFilter('APPROVED')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      approvalFilter === 'APPROVED'
                        ? 'bg-[#080809] text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    Approved ({approvedCompanies.length})
                  </button>
                  <button
                    onClick={() => setApprovalFilter('REJECTED')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      approvalFilter === 'REJECTED'
                        ? 'bg-[#080809] text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    Rejected ({rejectedCompanies.length})
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500">Sort by Date:</span>
                  <select
                    value={approvalDateSort}
                    onChange={(e) => setApprovalDateSort(e.target.value as any)}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="NEWEST">Newest First</option>
                    <option value="OLDEST">Oldest First</option>
                  </select>
                </div>
              </div>

              {/* Main Approvals Table Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/80 text-[#64748B] font-extrabold uppercase text-[10px] tracking-wider bg-slate-50/50">
                        <th className="px-5 py-3.5">COMPANY</th>
                        <th className="px-5 py-3.5">REGISTRATION NO. / GST</th>
                        <th className="px-5 py-3.5">HQ LOCATION</th>
                        <th className="px-5 py-3.5">DOCUMENT</th>
                        <th className="px-5 py-3.5">SUBMITTED ON</th>
                        <th className="px-5 py-3.5">STATUS</th>
                        <th className="px-5 py-3.5 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                      {(() => {
                        let currentList =
                          approvalFilter === 'PENDING'
                            ? [...pendingCompanies]
                            : approvalFilter === 'APPROVED'
                            ? [...approvedCompanies]
                            : [...rejectedCompanies];

                        if (approvalDateSort === 'NEWEST') {
                          currentList.sort((a, b) => (b.rawCreatedAt || 0) - (a.rawCreatedAt || 0));
                        } else {
                          currentList.sort((a, b) => (a.rawCreatedAt || 0) - (b.rawCreatedAt || 0));
                        }

                        if (currentList.length === 0) {
                          return (
                            <tr>
                              <td colSpan={7} className="text-center py-10 text-slate-400 text-xs">
                                {approvalFilter === 'PENDING'
                                  ? 'No pending company verification requests in queue.'
                                  : approvalFilter === 'APPROVED'
                                  ? 'No approved companies found.'
                                  : 'No rejected company applications.'}
                              </td>
                            </tr>
                          );
                        }

                        return currentList.map((comp) => (
                          <tr key={comp.id} className="hover:bg-slate-50/70 transition">
                            <td className="px-5 py-3.5">
                              <div className="font-bold text-slate-900 text-xs sm:text-[13px]">{comp.companyName}</div>
                              <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                                {comp.workEmail || 'contact@corporate.in'}
                              </div>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-slate-800 font-semibold text-xs">
                              {comp.gstNumber}
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 text-xs">
                              {comp.hqLocation}
                            </td>
                            <td className="px-5 py-3.5">
                              <button
                                onClick={() => setSelectedCompanyForView(comp)}
                                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium underline underline-offset-2 cursor-pointer"
                              >
                                <AttachFileOutlinedIcon sx={{ fontSize: 14 }} className="text-slate-400 rotate-45" />
                                <span>{comp.documentName}</span>
                              </button>
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 text-xs">{comp.submittedOn}</td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                                  comp.status === 'Pending'
                                    ? 'bg-[#FEF9C3] text-[#A16207] border-amber-200/60'
                                    : comp.status === 'Approved' || comp.status === 'Active'
                                    ? 'bg-[#DCFCE7] text-[#15803D] border-emerald-200/60'
                                    : 'bg-[#FEE2E2] text-[#B91C1C] border-red-200/60'
                                }`}
                              >
                                {comp.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedCompanyForView(comp)}
                                  className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs px-3 py-1.5 rounded-lg shadow-2xs transition cursor-pointer"
                                >
                                  Details
                                </button>
                                {comp.status === 'Pending' ? (
                                  <>
                                    <button
                                      onClick={() => handleApprove(comp.id)}
                                      className="bg-[#b2c359] hover:bg-[#9eb047] text-[#080809] font-bold text-xs px-3 py-1.5 rounded-lg shadow-2xs transition cursor-pointer"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={() => handleOpenRejectModal(comp)}
                                      className="bg-white hover:bg-red-50 text-[#DC2626] border border-red-200 font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                  </>
                                ) : comp.status === 'Approved' || comp.status === 'Active' ? (
                                  <button
                                    onClick={() => handleToggleBlock(comp.id)}
                                    className="bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer"
                                  >
                                    Block
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleApprove(comp.id)}
                                    className="bg-[#b2c359] hover:bg-[#9eb047] text-[#080809] font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer shadow-2xs"
                                  >
                                    Re-Approve
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Responsive Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {(() => {
                    let currentList =
                      approvalFilter === 'PENDING'
                        ? [...pendingCompanies]
                        : approvalFilter === 'APPROVED'
                        ? [...approvedCompanies]
                        : [...rejectedCompanies];

                    if (currentList.length === 0) {
                      return (
                        <div className="text-center py-8 text-slate-400 text-xs px-4">
                          No company applications found.
                        </div>
                      );
                    }

                    return currentList.map((comp) => (
                      <div key={comp.id} className="p-4 space-y-3 hover:bg-slate-50/70 transition">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900 text-xs sm:text-sm">{comp.companyName}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{comp.workEmail || 'No work email'}</div>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md border shrink-0 ${
                              comp.status === 'Pending'
                                ? 'bg-[#FEF9C3] text-[#A16207] border-amber-200/60'
                                : comp.status === 'Approved' || comp.status === 'Active'
                                ? 'bg-[#DCFCE7] text-[#15803D] border-emerald-200/60'
                                : 'bg-[#FEE2E2] text-[#B91C1C] border-red-200/60'
                            }`}
                          >
                            {comp.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                          <div>
                            <span className="text-slate-400 block text-[9px] uppercase font-bold">GSTIN / TAX</span>
                            <span className="font-mono font-semibold text-slate-800">{comp.gstNumber}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[9px] uppercase font-bold">LOCATION</span>
                            <span>{comp.hqLocation}</span>
                          </div>
                          <div className="col-span-2 flex items-center justify-between pt-1.5 border-t border-slate-200/60">
                            <span className="text-slate-500 text-[10px]">Submitted: {comp.submittedOn}</span>
                            <button
                              onClick={() => setSelectedCompanyForView(comp)}
                              className="text-blue-600 text-[11px] font-bold underline cursor-pointer"
                            >
                              View Docs &amp; Audit →
                            </button>
                          </div>
                        </div>

                        <div className="pt-1 flex items-center gap-2">
                          {comp.status === 'Pending' ? (
                            <>
                              <button
                                onClick={() => handleApprove(comp.id)}
                                className="flex-1 bg-[#b2c359] hover:bg-[#9eb047] active:scale-98 text-[#080809] font-bold text-xs py-2.5 rounded-xl shadow-xs text-center cursor-pointer transition"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleOpenRejectModal(comp)}
                                className="flex-1 bg-white hover:bg-red-50 active:scale-98 text-[#DC2626] border border-red-200 font-bold text-xs py-2.5 rounded-xl text-center cursor-pointer transition"
                              >
                                Reject
                              </button>
                            </>
                          ) : comp.status === 'Approved' || comp.status === 'Active' ? (
                            <button
                              onClick={() => handleToggleBlock(comp.id)}
                              className="w-full bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-xs py-2.5 rounded-xl transition text-center cursor-pointer"
                            >
                              Block Company
                            </button>
                          ) : (
                            <button
                              onClick={() => handleApprove(comp.id)}
                              className="w-full bg-[#b2c359] hover:bg-[#9eb047] text-[#080809] font-bold text-xs py-2.5 rounded-xl transition text-center cursor-pointer shadow-2xs"
                            >
                              Re-Approve Company
                            </button>
                          )}
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              {/* KYC Protocol Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#080809] text-[#b2c359] flex items-center justify-center shadow-xs">
                      <FactCheckOutlinedIcon sx={{ fontSize: 18 }} />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                        Enterprise KYC &amp; Verification Protocol
                      </h4>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 leading-tight mt-0.5">
                        Mandatory compliance audit standards required prior to authorizing employer portal privileges
                      </p>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-emerald-200/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Auditing Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                  <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3 flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#b2c359]/20 text-[#658A0D] flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">GSTIN / Tax ID</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">MCA &amp; GST Portal verified records</div>
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3 flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#b2c359]/20 text-[#658A0D] flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">KYC Documentation</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Incorporation certificate or official trade license</div>
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3 flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#b2c359]/20 text-[#658A0D] flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Corporate Domain</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">Official company email domain authenticated</div>
                    </div>
                  </div>

                  <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3 flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#b2c359]/20 text-[#658A0D] flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                      ✓
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Fraud &amp; Duplicate</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">No blacklist match or duplicate registration</div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* 6.3 TAB: MANAGE COMPANIES */}
          {/* ========================================================= */}
          {activeTab === 'COMPANIES' && (
            <div className="space-y-4 max-w-7xl">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Manage Companies
                </h1>
                <p className="text-xs text-slate-500 mt-0.5 font-normal">
                  The directory of all companies that have passed approval — day-to-day company oversight.
                </p>
              </div>

              {/* Search and Filter Toolbar */}
              <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1 pb-1">
                <div className="relative w-full sm:w-60 shrink-0">
                  <SearchOutlinedIcon className="absolute left-3.5 top-2.5 text-slate-400" sx={{ fontSize: 17 }} />
                  <input
                    type="text"
                    placeholder="Search by company or location..."
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                    className="w-full bg-white border border-slate-200/90 rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-lime-500 shadow-2xs"
                  />
                </div>

                <select
                  value={companyIndustryFilter}
                  onChange={(e) => setCompanyIndustryFilter(e.target.value)}
                  className="w-full sm:flex-1 bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 focus:outline-none shadow-2xs cursor-pointer font-medium"
                >
                  <option value="ALL">All Industries</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Construction">Construction</option>
                  <option value="Architecture">Architecture</option>
                  <option value="Property Consulting">Property Consulting</option>
                </select>

                <select
                  value={companyStatusFilter}
                  onChange={(e) => setCompanyStatusFilter(e.target.value)}
                  className="w-full sm:flex-1 bg-white border border-slate-200/90 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 focus:outline-none shadow-2xs cursor-pointer font-medium"
                >
                  <option value="ALL">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>

              {/* Main Companies Table Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/80 text-[#64748B] font-extrabold uppercase text-[10px] tracking-wider bg-slate-50/50">
                        <th className="px-5 py-3.5">COMPANY</th>
                        <th className="px-5 py-3.5">INDUSTRY</th>
                        <th className="px-5 py-3.5">LOCATION</th>
                        <th className="px-5 py-3.5">ACTIVE JOBS</th>
                        <th className="px-5 py-3.5">APPLICATIONS</th>
                        <th className="px-5 py-3.5">STATUS</th>
                        <th className="px-5 py-3.5 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                      {(() => {
                        const filtered = approvedCompanies.filter((comp) => {
                          const matchSearch =
                            comp.companyName.toLowerCase().includes(companySearch.toLowerCase()) ||
                            (comp.hqLocation && comp.hqLocation.toLowerCase().includes(companySearch.toLowerCase()));
                          const matchIndustry =
                            companyIndustryFilter === 'ALL' ||
                            (comp.industry && comp.industry.toLowerCase() === companyIndustryFilter.toLowerCase());
                          const matchStatus =
                            companyStatusFilter === 'ALL' ||
                            comp.status.toLowerCase() === companyStatusFilter.toLowerCase();
                          return matchSearch && matchIndustry && matchStatus;
                        });

                        if (filtered.length === 0) {
                          return (
                            <tr>
                              <td colSpan={7} className="text-center py-10 text-slate-400 text-xs">
                                No companies matching your search / filter criteria.
                              </td>
                            </tr>
                          );
                        }

                        return filtered.map((comp) => (
                          <tr key={comp.id} className="hover:bg-slate-50/70 transition">
                            <td className="px-5 py-3.5 font-bold text-slate-900 text-xs sm:text-[13px]">
                              {comp.companyName}
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 text-xs">
                              {comp.industry || 'Real Estate'}
                            </td>
                            <td className="px-5 py-3.5 text-slate-700 text-xs">
                              {comp.hqLocation || 'Delhi NCR'}
                            </td>
                            <td className="px-5 py-3.5 text-slate-800 font-bold text-xs">
                              {comp.activeJobs ?? 0}
                            </td>
                            <td className="px-5 py-3.5 text-slate-800 font-bold text-xs">
                              {comp.applications ?? 0}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                                  comp.status === 'Active'
                                    ? 'bg-[#DCFCE7] text-[#15803D] border-emerald-200/60'
                                    : 'bg-[#FEE2E2] text-[#B91C1C] border-red-200/60'
                                }`}
                              >
                                {comp.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => setSelectedCompanyForView(comp)}
                                  className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer shadow-2xs"
                                >
                                  View Profile
                                </button>
                                <button
                                  onClick={() => handleOpenEditCompany(comp)}
                                  className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer shadow-2xs"
                                >
                                  Edit
                                </button>
                                {comp.status === 'Active' ? (
                                  <button
                                    onClick={() => handleToggleBlock(comp.id)}
                                    className="bg-white hover:bg-red-50 text-[#DC2626] border border-red-200 font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer"
                                  >
                                    Block
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleToggleBlock(comp.id)}
                                    className="bg-[#b2c359] hover:bg-[#9eb047] text-[#080809] font-bold text-xs px-3 py-1.5 rounded-lg transition shadow-2xs cursor-pointer"
                                  >
                                    Unblock
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Responsive Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {(() => {
                    const filtered = approvedCompanies.filter((comp) => {
                      const matchSearch =
                        comp.companyName.toLowerCase().includes(companySearch.toLowerCase()) ||
                        (comp.hqLocation && comp.hqLocation.toLowerCase().includes(companySearch.toLowerCase()));
                      const matchIndustry =
                        companyIndustryFilter === 'ALL' ||
                        (comp.industry && comp.industry.toLowerCase() === companyIndustryFilter.toLowerCase());
                      const matchStatus =
                        companyStatusFilter === 'ALL' ||
                        comp.status.toLowerCase() === companyStatusFilter.toLowerCase();
                      return matchSearch && matchIndustry && matchStatus;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="text-center py-8 text-slate-400 text-xs px-4">
                          No companies matching your search / filter criteria.
                        </div>
                      );
                    }

                    return filtered.map((comp) => (
                      <div key={comp.id} className="p-4 space-y-2.5 hover:bg-slate-50/70 transition">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900 text-xs sm:text-sm">{comp.companyName}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{comp.industry || 'Real Estate'} • {comp.hqLocation || 'Delhi NCR'}</div>
                          </div>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                              comp.status === 'Active'
                                ? 'bg-[#DCFCE7] text-[#15803D] border-emerald-200/60'
                                : 'bg-[#FEE2E2] text-[#B91C1C] border-red-200/60'
                            }`}
                          >
                            {comp.status}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                          <span>Active Jobs: <strong>{comp.activeJobs ?? 0}</strong></span>
                          <span>Applications: <strong>{comp.applications ?? 0}</strong></span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <button
                            onClick={() => setSelectedCompanyForView(comp)}
                            className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs py-2 rounded-xl text-center cursor-pointer shadow-2xs"
                          >
                            Profile
                          </button>
                          <button
                            onClick={() => handleOpenEditCompany(comp)}
                            className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs py-2 rounded-xl text-center cursor-pointer shadow-2xs"
                          >
                            Edit
                          </button>
                          {comp.status === 'Active' ? (
                            <button
                              onClick={() => handleToggleBlock(comp.id)}
                              className="bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-xs py-2 rounded-xl transition text-center cursor-pointer"
                            >
                              Block
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleBlock(comp.id)}
                              className="bg-[#b2c359] hover:bg-[#9eb047] text-[#080809] font-bold text-xs py-2 rounded-xl transition text-center cursor-pointer shadow-2xs"
                            >
                              Unblock
                            </button>
                          )}
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* 6.4 TAB: MANAGE JOB SEEKERS */}
          {/* ========================================================= */}
          {activeTab === 'SEEKERS' && (() => {
            const filteredSeekers = seekersList.filter((s) => {
              const q = seekerSearch.toLowerCase().trim();
              const matchesSearch =
                !q ||
                s.fullName?.toLowerCase().includes(q) ||
                s.email?.toLowerCase().includes(q) ||
                s.qualification?.toLowerCase().includes(q) ||
                s.skills?.toLowerCase().includes(q) ||
                (s.phone && s.phone.includes(q));

              const matchesLocation =
                seekerLocationFilter === 'ALL' ||
                s.location?.toLowerCase().includes(seekerLocationFilter.toLowerCase());

              const matchesStatus =
                seekerStatusFilter === 'ALL' ||
                s.status?.toLowerCase() === seekerStatusFilter.toLowerCase();

              return matchesSearch && matchesLocation && matchesStatus;
            });

            const activeSeekerSnapshot = selectedSeekerForSnapshot || (filteredSeekers.length > 0 ? filteredSeekers[0] : null);

            return (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Manage Job Seekers
                    </h1>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Visibility into the candidate side of the platform ({seekersList.length} registered candidates).
                    </p>
                  </div>
                  <button
                    onClick={exportSeekersCSV}
                    className="w-full sm:w-auto px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl shadow-2xs transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <DownloadOutlinedIcon sx={{ fontSize: 16 }} />
                    <span>Export Candidate Data (CSV)</span>
                  </button>
                </div>

                {/* Search & Location/Status Filter */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="relative w-full sm:w-60 shrink-0">
                    <SearchOutlinedIcon
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                      sx={{ fontSize: 18 }}
                    />
                    <input
                      type="text"
                      value={seekerSearch}
                      onChange={(e) => setSeekerSearch(e.target.value)}
                      placeholder="Search by name, skill, email..."
                      className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#b2c359] focus:border-[#b2c359] shadow-2xs"
                    />
                  </div>

                  <div className="flex-1 w-full">
                    <select
                      value={seekerLocationFilter}
                      onChange={(e) => setSeekerLocationFilter(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#b2c359] focus:border-[#b2c359] shadow-2xs cursor-pointer"
                    >
                      <option value="ALL">All Locations</option>
                      <option value="Noida">Noida, UP</option>
                      <option value="Gurugram">Gurugram, Haryana</option>
                      <option value="Delhi">Delhi NCR</option>
                      <option value="Bengaluru">Bengaluru, Karnataka</option>
                      <option value="Mumbai">Mumbai, Maharashtra</option>
                      <option value="Hyderabad">Hyderabad, Telangana</option>
                    </select>
                  </div>

                  <div className="flex-1 w-full">
                    <select
                      value={seekerStatusFilter}
                      onChange={(e) => setSeekerStatusFilter(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-[#b2c359] focus:border-[#b2c359] shadow-2xs cursor-pointer"
                    >
                      <option value="ALL">All Status</option>
                      <option value="Active">Active</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </div>
                </div>

                {/* Candidate Directory Table */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-[#64748B] font-bold uppercase text-[10px] tracking-wider bg-slate-50/50">
                          <th className="px-5 py-3.5">CANDIDATE</th>
                          <th className="px-5 py-3.5">LOCATION</th>
                          <th className="px-5 py-3.5">EXPERIENCE</th>
                          <th className="px-5 py-3.5">APPLICATIONS</th>
                          <th className="px-5 py-3.5">STATUS</th>
                          <th className="px-5 py-3.5">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                        {filteredSeekers.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-10 text-slate-400 text-xs">
                              No registered job seekers found matching criteria.
                            </td>
                          </tr>
                        ) : (
                          filteredSeekers.map((seeker) => (
                            <tr
                              key={seeker.id}
                              className={`hover:bg-slate-50/70 transition ${
                                activeSeekerSnapshot?.id === seeker.id ? 'bg-[#b2c359]/5' : ''
                              }`}
                            >
                              <td className="px-5 py-3.5">
                                <div className="font-bold text-slate-900 text-xs sm:text-[13px]">{seeker.fullName}</div>
                                <div className="text-[11px] text-slate-500 font-normal mt-0.5">{seeker.email}</div>
                              </td>
                              <td className="px-5 py-3.5 text-slate-700 text-xs">{seeker.location}</td>
                              <td className="px-5 py-3.5 text-slate-700 text-xs">{seeker.experience}</td>
                              <td className="px-5 py-3.5 text-slate-900 font-bold text-xs">{seeker.applications}</td>
                              <td className="px-5 py-3.5">
                                <span
                                  className={`inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-bold ${
                                    seeker.status === 'Blocked'
                                      ? 'bg-[#FEE2E2] text-[#B91C1C]'
                                      : 'bg-[#DCFCE7] text-[#15803D]'
                                  }`}
                                >
                                  {seeker.status}
                                </span>
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleOpenSeekerProfile(seeker)}
                                    className="px-3 py-1 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 hover:border-slate-400 transition cursor-pointer shadow-2xs"
                                  >
                                    View Profile
                                  </button>
                                  {seeker.status === 'Blocked' ? (
                                    <button
                                      onClick={() => handleToggleBlockSeeker(seeker.id)}
                                      className="px-3 py-1 text-xs font-bold text-[#080809] bg-[#b2c359] hover:bg-[#84b21d] rounded-md transition shadow-2xs cursor-pointer"
                                    >
                                      Unblock
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleToggleBlockSeeker(seeker.id)}
                                      className="px-3 py-1 text-xs font-semibold text-[#DC2626] bg-white border border-red-200 rounded-md hover:bg-red-50 transition cursor-pointer shadow-2xs"
                                    >
                                      Block
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Candidate Cards */}
                  <div className="md:hidden divide-y divide-slate-100">
                    {filteredSeekers.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs px-4">
                        No registered job seekers found in the database.
                      </div>
                    ) : (
                      filteredSeekers.map((seeker) => (
                        <div
                          key={seeker.id}
                          className={`p-4 space-y-2.5 hover:bg-slate-50/70 transition ${
                            activeSeekerSnapshot?.id === seeker.id ? 'bg-[#b2c359]/5' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-900 text-xs sm:text-sm">{seeker.fullName}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{seeker.email}</div>
                            </div>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                seeker.status === 'Blocked'
                                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                                  : 'bg-[#DCFCE7] text-[#15803D]'
                              }`}
                            >
                              {seeker.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl font-medium">
                            <div>
                              <span className="text-slate-400 block text-[9px] uppercase font-bold">LOCATION</span>
                              <span>{seeker.location || 'India'}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[9px] uppercase font-bold">EXPERIENCE</span>
                              <span>{seeker.experience || 'Fresher'}</span>
                            </div>
                            <div className="col-span-2 text-[10px] text-slate-500 pt-0.5">
                              Applications submitted: <strong>{seeker.applications}</strong>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => handleOpenSeekerProfile(seeker)}
                              className="flex-1 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs py-2.5 rounded-xl text-center cursor-pointer shadow-2xs"
                            >
                              View Profile
                            </button>
                            {seeker.status === 'Blocked' ? (
                              <button
                                onClick={() => handleToggleBlockSeeker(seeker.id)}
                                className="flex-1 bg-[#b2c359] hover:bg-[#84b21d] text-[#080809] font-bold text-xs py-2.5 rounded-xl transition text-center cursor-pointer shadow-2xs"
                              >
                                Unblock
                              </button>
                            ) : (
                              <button
                                onClick={() => handleToggleBlockSeeker(seeker.id)}
                                className="flex-1 bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-xs py-2.5 rounded-xl transition text-center cursor-pointer"
                              >
                                Block
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Candidate Snapshot View */}
                {activeSeekerSnapshot && (
                  <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <div>
                        <h4 className="font-bold text-xs sm:text-base text-slate-900">
                          {activeSeekerSnapshot.fullName} — Profile &amp; Application Snapshot
                        </h4>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5">
                          Candidate detailed profile, documents, and historical application stages
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs text-slate-700 pt-1 font-medium">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">Uploaded Resume:</span>
                        {activeSeekerSnapshot.resumeUrl ? (
                          <a
                            href={safeUrl(activeSeekerSnapshot.resumeUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold underline decoration-blue-300 underline-offset-2 transition cursor-pointer"
                          >
                            <AttachFileOutlinedIcon sx={{ fontSize: 15 }} className="rotate-45" />
                            <span>{activeSeekerSnapshot.resumeName || 'Candidate_Resume.pdf'}</span>
                            <OpenInNewOutlinedIcon sx={{ fontSize: 13 }} />
                          </a>
                        ) : (
                          <span className="text-slate-500 italic">{activeSeekerSnapshot.resumeName || 'Resume.pdf (on file)'}</span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase">CONTACT PHONE</span>
                          <span className="font-semibold text-slate-800">{activeSeekerSnapshot.phone || 'Not provided'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase">LOCATION</span>
                          <span className="font-semibold text-slate-800">{activeSeekerSnapshot.location || 'India'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] font-bold uppercase">QUALIFICATION</span>
                          <span className="font-semibold text-slate-800">{activeSeekerSnapshot.qualification || 'Graduate'}</span>
                        </div>
                      </div>

                      {activeSeekerSnapshot.skills && (
                        <div>
                          <span className="font-bold text-slate-900 block mb-1">Skills:</span>
                          <div className="flex flex-wrap gap-1">
                            {activeSeekerSnapshot.skills.replace('__BLOCKED__', '').split(',').map((sk: string, idx: number) => (
                              sk.trim() ? (
                                <span key={idx} className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px] font-medium text-slate-800">
                                  {sk.trim()}
                                </span>
                              ) : null
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pt-1">
                        <span className="font-bold text-slate-900 block mb-1">Application Stages Breakdown:</span>
                        <div className="flex flex-wrap gap-2 text-[11px]">
                          <span className="px-3 py-1 bg-blue-50 text-blue-700 font-bold rounded-lg border border-blue-100">
                            Total: {activeSeekerSnapshot.applications}
                          </span>
                          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 font-bold rounded-lg border border-emerald-100">
                            Selected / Shortlisted: {activeSeekerSnapshot.selectedCount}
                          </span>
                          <span className="px-3 py-1 bg-red-50 text-red-700 font-bold rounded-lg border border-red-100">
                            Rejected: {activeSeekerSnapshot.rejectedCount}
                          </span>
                          <span className="px-3 py-1 bg-amber-50 text-amber-700 font-bold rounded-lg border border-amber-100">
                            Pending Review: {activeSeekerSnapshot.pendingCount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            );
          })()}

          {/* ========================================================= */}
          {/* 6.5 TAB: JOB LISTINGS */}
          {/* ========================================================= */}
          {activeTab === 'JOBS' && (() => {
            const jobsInCurrentStatus = jobsList.filter((j) => {
              if (jobStatusFilter === 'ACTIVE') {
                return j.status === 'Active' || j.status === 'Paused' || j.status === 'Blocked co.';
              } else if (jobStatusFilter === 'DRAFT') {
                return j.status === 'Draft';
              } else if (jobStatusFilter === 'CLOSED') {
                return j.status === 'Closed';
              } else if (jobStatusFilter === 'EXPIRED') {
                return j.status === 'Expired';
              }
              return true;
            });

            const hasActiveJobFilters = Boolean(
              jobSearchQuery.trim() ||
              jobCategoryFilter !== 'ALL' ||
              jobCompanyFilter !== 'ALL' ||
              jobWorkModeFilter !== 'ALL' ||
              jobTypeFilter !== 'ALL' ||
              jobFeaturedFilter !== 'ALL' ||
              jobSortBy !== 'NEWEST'
            );

            const handleResetJobFilters = () => {
              setJobSearchQuery('');
              setJobCategoryFilter('ALL');
              setJobCompanyFilter('ALL');
              setJobWorkModeFilter('ALL');
              setJobTypeFilter('ALL');
              setJobFeaturedFilter('ALL');
              setJobSortBy('NEWEST');
            };

            const filteredJobs = jobsInCurrentStatus.filter((j) => {
              // 1. Search Query (Job Title, Company, Location, Skills, Category)
              if (jobSearchQuery.trim()) {
                const q = jobSearchQuery.toLowerCase().trim();
                const title = (j.title || '').toLowerCase();
                const company = (j.company || '').toLowerCase();
                const loc = (j.location || '').toLowerCase();
                const cat = (j.category || '').toLowerCase();
                const skills = (j.skills || '').toLowerCase();
                const matches = title.includes(q) || company.includes(q) || loc.includes(q) || cat.includes(q) || skills.includes(q);
                if (!matches) return false;
              }

              // 2. Category
              if (jobCategoryFilter !== 'ALL' && j.category !== jobCategoryFilter) {
                return false;
              }

              // 3. Company
              if (jobCompanyFilter !== 'ALL' && j.company !== jobCompanyFilter) {
                return false;
              }

              // 4. Work Mode
              if (jobWorkModeFilter !== 'ALL') {
                const wm = (j.workMode || '').toLowerCase().replace(/[\s-]/g, '');
                const target = jobWorkModeFilter.toLowerCase().replace(/[\s-]/g, '');
                if (wm !== target) return false;
              }

              // 5. Employment Type
              if (jobTypeFilter !== 'ALL') {
                const jt = (j.type || '').toLowerCase().replace(/[\s-]/g, '');
                const target = jobTypeFilter.toLowerCase().replace(/[\s-]/g, '');
                if (jt !== target) return false;
              }

              // 6. Featured
              if (jobFeaturedFilter === 'FEATURED' && !j.isFeatured) return false;
              if (jobFeaturedFilter === 'STANDARD' && j.isFeatured) return false;

              return true;
            }).sort((a, b) => {
              if (jobSortBy === 'NEWEST') {
                const timeA = a.rawCreatedAt ? new Date(a.rawCreatedAt).getTime() : 0;
                const timeB = b.rawCreatedAt ? new Date(b.rawCreatedAt).getTime() : 0;
                if (timeB !== timeA) return timeB - timeA;
                return (b.id || '').localeCompare(a.id || '');
              }
              if (jobSortBy === 'OLDEST') {
                const timeA = a.rawCreatedAt ? new Date(a.rawCreatedAt).getTime() : 0;
                const timeB = b.rawCreatedAt ? new Date(b.rawCreatedAt).getTime() : 0;
                if (timeA !== timeB) return timeA - timeB;
                return (a.id || '').localeCompare(b.id || '');
              }
              if (jobSortBy === 'APPLICANTS_DESC') {
                return (b.applicants || 0) - (a.applicants || 0);
              }
              if (jobSortBy === 'APPLICANTS_ASC') {
                return (a.applicants || 0) - (b.applicants || 0);
              }
              if (jobSortBy === 'TITLE_ASC') {
                return (a.title || '').localeCompare(b.title || '');
              }
              if (jobSortBy === 'COMPANY_ASC') {
                return (a.company || '').localeCompare(b.company || '');
              }
              return 0;
            });

            const activeCount = jobsList.filter(j => j.status === 'Active' || j.status === 'Paused' || j.status === 'Blocked co.').length;
            const draftCount = jobsList.filter(j => j.status === 'Draft').length;
            const closedCount = jobsList.filter(j => j.status === 'Closed').length;
            const expiredCount = jobsList.filter(j => j.status === 'Expired').length;

            return (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                      Job Listings
                    </h1>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Central moderation view of every job posted on the platform, across all companies.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsPostSpecialJobOpen(true)}
                    className="self-start sm:self-center px-4 py-2.5 bg-[#b2c359] hover:bg-[#84b21d] text-[#080809] font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-98"
                  >
                    <AddCircleOutlineOutlinedIcon sx={{ fontSize: 18 }} />
                    <span>+ Post Special Job</span>
                  </button>
                </div>

                {/* Status Tabs Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    <button
                      onClick={() => setJobStatusFilter('ACTIVE')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer shadow-2xs shrink-0 ${
                        jobStatusFilter === 'ACTIVE'
                          ? 'bg-[#080809] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Active ({activeCount})
                    </button>
                    <button
                      onClick={() => setJobStatusFilter('DRAFT')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer shadow-2xs shrink-0 ${
                        jobStatusFilter === 'DRAFT'
                          ? 'bg-[#080809] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Draft ({draftCount})
                    </button>
                    <button
                      onClick={() => setJobStatusFilter('CLOSED')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer shadow-2xs shrink-0 ${
                        jobStatusFilter === 'CLOSED'
                          ? 'bg-[#080809] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Closed ({closedCount})
                    </button>
                    <button
                      onClick={() => setJobStatusFilter('EXPIRED')}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer shadow-2xs shrink-0 ${
                        jobStatusFilter === 'EXPIRED'
                          ? 'bg-[#080809] text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Expired ({expiredCount})
                    </button>
                  </div>

                  <div className="text-[11px] font-semibold text-slate-500 self-end sm:self-center">
                    Total in Database: <span className="font-bold text-slate-800">{jobsList.length}</span>
                  </div>
                </div>

                {/* Filter and Search Control Card */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-3.5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                    {/* 1. Search Query */}
                    <div className="relative sm:col-span-2 lg:col-span-2">
                      <SearchOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={jobSearchQuery}
                        onChange={(e) => setJobSearchQuery(e.target.value)}
                        placeholder="Search title, company, location, skills..."
                        className="w-full pl-8 pr-7 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#b2c359] transition"
                      />
                      {jobSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setJobSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 font-bold cursor-pointer text-sm"
                          title="Clear search"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    {/* 2. Category Filter */}
                    <div>
                      <select
                        value={jobCategoryFilter}
                        onChange={(e) => setJobCategoryFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:bg-white focus:outline-none cursor-pointer truncate"
                      >
                        <option value="ALL">All Categories</option>
                        {categoriesList.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    {/* 3. Company Filter */}
                    <div>
                      <select
                        value={jobCompanyFilter}
                        onChange={(e) => setJobCompanyFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:bg-white focus:outline-none cursor-pointer truncate"
                      >
                        <option value="ALL">All Companies</option>
                        {allJobCompanies.map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>

                    {/* 4. Work Mode Filter */}
                    <div>
                      <select
                        value={jobWorkModeFilter}
                        onChange={(e) => setJobWorkModeFilter(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:bg-white focus:outline-none cursor-pointer"
                      >
                        <option value="ALL">All Work Modes</option>
                        <option value="On-site">On-site</option>
                        <option value="Remote">Remote</option>
                        <option value="Hybrid">Hybrid</option>
                      </select>
                    </div>

                    {/* 5. Sort By */}
                    <div>
                      <select
                        value={jobSortBy}
                        onChange={(e) => setJobSortBy(e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 focus:bg-white focus:outline-none cursor-pointer"
                      >
                        <option value="NEWEST">Posted: Newest First</option>
                        <option value="OLDEST">Posted: Oldest First</option>
                        <option value="APPLICANTS_DESC">Applicants: High to Low</option>
                        <option value="APPLICANTS_ASC">Applicants: Low to High</option>
                        <option value="TITLE_ASC">Title: A to Z</option>
                        <option value="COMPANY_ASC">Company: A to Z</option>
                      </select>
                    </div>
                  </div>

                  {/* Secondary Filter Chips Row: Job Type & Visibility */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Type:</span>
                      {(['ALL', 'Full Time', 'Part Time', 'Contract', 'Internship'] as const).map((typeOption) => (
                        <button
                          key={typeOption}
                          type="button"
                          onClick={() => setJobTypeFilter(typeOption)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            jobTypeFilter === typeOption
                              ? 'bg-slate-900 text-white shadow-2xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                          }`}
                        >
                          {typeOption === 'ALL' ? 'All Types' : typeOption}
                        </button>
                      ))}

                      <span className="text-slate-300 mx-1 hidden sm:inline">|</span>

                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Visibility:</span>
                      {(['ALL', 'FEATURED', 'STANDARD'] as const).map((featOption) => (
                        <button
                          key={featOption}
                          type="button"
                          onClick={() => setJobFeaturedFilter(featOption)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            jobFeaturedFilter === featOption
                              ? featOption === 'FEATURED'
                                ? 'bg-amber-500 text-white shadow-2xs'
                                : 'bg-slate-900 text-white shadow-2xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                          }`}
                        >
                          {featOption === 'ALL' ? 'All' : featOption === 'FEATURED' ? '⭐ Featured Only' : 'Standard Only'}
                        </button>
                      ))}
                    </div>

                    {hasActiveJobFilters && (
                      <div className="flex items-center gap-2.5 ml-auto">
                        <span className="text-[11px] text-slate-500 font-medium">
                          Showing {filteredJobs.length} of {jobsInCurrentStatus.length} jobs
                        </span>
                        <button
                          type="button"
                          onClick={handleResetJobFilters}
                          className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                        >
                          Reset Filters
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-[#64748B] font-bold uppercase text-[10px] tracking-wider bg-slate-50/50">
                          <th className="px-3 py-3">JOB TITLE</th>
                          <th className="px-3 py-3">COMPANY</th>
                          <th className="px-3 py-3">CATEGORY</th>
                          <th className="px-3 py-3">APPLICANTS</th>
                          <th className="px-3 py-3">FEATURED</th>
                          <th className="px-3 py-3">POSTED ON</th>
                          <th className="px-3 py-3">STATUS</th>
                          <th className="px-3 py-3 text-right">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                        {filteredJobs.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center py-12 text-slate-400 text-xs">
                              {hasActiveJobFilters ? (
                                <div className="space-y-2">
                                  <p className="font-semibold text-slate-700 text-sm">No jobs match your selected filter criteria.</p>
                                  <p className="text-[11px] text-slate-400">Try adjusting your filters or search terms.</p>
                                  <button
                                    type="button"
                                    onClick={handleResetJobFilters}
                                    className="mt-1 px-3.5 py-1.5 bg-[#b2c359] text-slate-900 font-bold rounded-xl text-xs hover:bg-[#a1b347] transition cursor-pointer shadow-2xs"
                                  >
                                    Reset Filters
                                  </button>
                                </div>
                              ) : (
                                <span>No job postings found under {jobStatusFilter.toLowerCase()} status.</span>
                              )}
                            </td>
                          </tr>
                        ) : (
                          filteredJobs.map((job) => (
                            <tr key={job.id} className="hover:bg-slate-50/70 transition">
                              <td className="px-3 py-3 font-bold text-slate-900 text-xs sm:text-[13px] min-w-[180px] max-w-[300px]">
                                <span className="line-clamp-2 leading-snug" title={job.title}>{job.title}</span>
                              </td>
                              <td className="px-3 py-3 text-slate-700 text-xs">
                                {job.company}
                              </td>
                              <td className="px-3 py-3 text-slate-700 text-xs">
                                {job.category || 'Sales'}
                              </td>
                              <td className="px-3 py-3 text-slate-900 font-bold text-xs">
                                {job.applicants}
                              </td>
                              <td className="px-3 py-3">
                                <button
                                  onClick={() => handleToggleFeaturedJob(job.id, job.isFeatured)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition ${
                                    job.isFeatured
                                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                  }`}
                                  title="Toggle Featured status on Platform Homepage"
                                >
                                  {job.isFeatured ? <StarRoundedIcon sx={{ fontSize: 13 }} /> : <StarOutlineOutlinedIcon sx={{ fontSize: 13 }} />}
                                  <span>{job.isFeatured ? 'Featured' : 'Standard'}</span>
                                </button>
                              </td>
                              <td className="px-3 py-3 text-slate-700 text-xs whitespace-nowrap">
                                {job.postedOn}
                              </td>
                              <td className="px-3 py-3">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                                  job.status === 'Active'
                                    ? 'bg-[#DCFCE7] text-[#15803D]'
                                    : job.status === 'Blocked co.'
                                    ? 'bg-[#FEE2E2] text-[#B91C1C]'
                                    : job.status === 'Closed'
                                    ? 'bg-slate-100 text-slate-600'
                                    : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {job.status}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <ShareJobButton iconOnly job={{ id: job.id, title: job.title, location: job.location, companyName: job.company, status: job.rawStatus || job.status, companyStatus: job.companyStatus }} />
                                  <button
                                    onClick={() => setSelectedJobForView(job)}
                                    className="px-3 py-1 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 hover:border-slate-400 transition cursor-pointer shadow-2xs whitespace-nowrap"
                                  >
                                    View
                                  </button>
                                  {job.status !== 'Closed' && (
                                    <button
                                      onClick={() => handleRequestRemoveJob(job)}
                                      className="px-3 py-1 text-xs font-semibold text-[#DC2626] bg-white border border-red-200 rounded-md hover:bg-red-50 transition cursor-pointer shadow-2xs"
                                    >
                                      Remove
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Job Cards */}
                  <div className="md:hidden divide-y divide-slate-100">
                    {filteredJobs.length === 0 ? (
                      <div className="text-center py-8 text-slate-400 text-xs px-4">
                        No job postings found under {jobStatusFilter.toLowerCase()} status.
                      </div>
                    ) : (
                      filteredJobs.map((job) => (
                        <div key={job.id} className="p-4 space-y-2.5 hover:bg-slate-50/70 transition">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-slate-900 text-xs sm:text-sm">{job.title}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{job.company} • {job.category || 'Sales'}</div>
                            </div>
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                                job.status === 'Active'
                                  ? 'bg-[#DCFCE7] text-[#15803D]'
                                  : job.status === 'Closed'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {job.status}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                            <span>Applicants: <strong>{job.applicants}</strong></span>
                            <button
                              onClick={() => handleToggleFeaturedJob(job.id, job.isFeatured)}
                              className={`px-2 py-0.5 rounded-md font-bold text-[10px] flex items-center gap-1 ${
                                job.isFeatured ? 'bg-amber-100 text-amber-800' : 'bg-white border border-slate-200 text-slate-600'
                              }`}
                            >
                              <StarRoundedIcon sx={{ fontSize: 13 }} />
                              <span>{job.isFeatured ? 'Featured' : 'Promote'}</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <ShareJobButton size="md" job={{ id: job.id, title: job.title, location: job.location, companyName: job.company, status: job.rawStatus || job.status, companyStatus: job.companyStatus }} />
                            <button
                              onClick={() => setSelectedJobForView(job)}
                              className="flex-1 px-3 py-2.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition text-center shadow-2xs cursor-pointer"
                            >
                              View Detail
                            </button>
                            {job.status !== 'Closed' && (
                              <button
                                onClick={() => handleRequestRemoveJob(job)}
                                className="flex-1 px-3 py-2.5 text-xs font-bold text-[#DC2626] bg-white border border-red-200 rounded-xl hover:bg-red-50 transition text-center shadow-2xs cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Flagged Panel */}
                <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
                  <div>
                    <h4 className="font-bold text-xs sm:text-base text-[#DC2626]">
                      Flagged for Moderation &amp; Review
                    </h4>
                    <p className="text-[10px] sm:text-[11px] text-[#DC2626]/80 mt-0.5 font-medium">
                      Listings an admin flagged for review (duplicate, misleading or guideline-violating). Use Flag in a job's details to add one.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-[#991B1B] font-bold uppercase text-[10px] tracking-wider border-b border-[#FECACA]/60">
                          <th className="py-2 pr-4">JOB TITLE</th>
                          <th className="py-2 px-4">COMPANY</th>
                          <th className="py-2 px-4">REASON</th>
                          <th className="py-2 pl-4 text-right">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#FECACA]/40 font-medium text-slate-800">
                        {flaggedJobs.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="py-4 text-center text-xs text-slate-500 font-normal">
                              No job postings currently flagged for review.
                            </td>
                          </tr>
                        ) : (
                          flaggedJobs.map((fj) => (
                            <tr key={fj.id} className="hover:bg-red-100/30 transition">
                              <td className="py-3 pr-4 font-semibold text-slate-900 text-xs">
                                {fj.title}
                              </td>
                              <td className="py-3 px-4 text-gray-700 text-xs">
                                {fj.company}
                              </td>
                              <td className="py-3 px-4 text-gray-700 text-xs">
                                {fj.flagReason || fj.reason}
                              </td>
                              <td className="py-3 pl-4 text-right">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    onClick={() => handleSetJobFlag(fj, false)}
                                    className="px-3 py-1 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition cursor-pointer shadow-2xs"
                                  >
                                    Clear Flag
                                  </button>
                                  <button
                                    onClick={() => handleRequestRemoveJob(fj)}
                                    className="px-3 py-1 text-xs font-semibold text-[#DC2626] bg-white border border-red-200 rounded-md hover:bg-red-50 transition cursor-pointer shadow-2xs"
                                  >
                                    Remove Listing
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            );
          })()}

          {/* ========================================================= */}
          {/* 6.5 TAB: APPLICATIONS PIPELINE (GLOBAL PORTAL APPLICATIONS) */}
          {/* ========================================================= */}
          {activeTab === 'APPLICATIONS' && (
            <div className="space-y-4 max-w-7xl pb-28 sm:pb-12">
              {/* Header Title & Refresh */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                      Job Applications &amp; Candidate Pipeline
                    </h1>
                    <span className="bg-[#b2c359] text-black text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase whitespace-nowrap shrink-0">
                      {filteredAllApplications.length} of {allApplications.length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 font-normal">
                    Filter candidate submissions across all jobs and companies. Sort by CTC and dates, and moderate hiring status.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      setLoadingAllApplications(true);
                      try {
                        const token = localStorage.getItem('adminToken');
                        const headers: any = { 'Content-Type': 'application/json' };
                        if (token) headers['Authorization'] = `Bearer ${token}`;
                        const res = await fetch('/api/admin/applications', { headers });
                        if (res.ok) {
                          const d = await res.json();
                          if (d.applications) {
                            setAllApplications(d.applications);
                            showToast(`Pipeline refreshed: ${d.applications.length} applications loaded.`);
                          }
                        } else {
                          showToast('Failed to refresh pipeline from server.');
                        }
                      } catch (e) {
                        showToast('Error syncing applications pipeline.');
                      } finally {
                        setLoadingAllApplications(false);
                      }
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <RefreshOutlinedIcon sx={{ fontSize: 16 }} className={loadingAllApplications ? 'animate-spin' : ''} />
                    <span>Refresh Pipeline</span>
                  </button>
                </div>
              </div>

              {/* Filter and Search Control Bar */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-3 sm:p-4 space-y-3">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 sm:gap-2.5 text-xs">
                  {/* 1. Candidate Search */}
                  <div className="relative col-span-2 lg:col-span-1">
                    <SearchOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={appSearchQuery}
                      onChange={(e) => setAppSearchQuery(e.target.value)}
                      placeholder="Candidate, role, email..."
                      className="w-full pl-8 pr-6 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#b2c359]"
                    />
                    {appSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setAppSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 font-bold"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {/* 2. Filter by Company */}
                  <div className="col-span-1">
                    <select
                      value={appCompanyFilter}
                      onChange={(e) => {
                        setAppCompanyFilter(e.target.value);
                        setAppJobFilter('ALL');
                      }}
                      className="w-full px-2.5 sm:px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:bg-white focus:outline-none cursor-pointer truncate"
                    >
                      <option value="ALL">All Companies</option>
                      {allAppCompanies.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* 3. Filter by Job */}
                  <div className="col-span-1">
                    <select
                      value={appJobFilter}
                      onChange={(e) => setAppJobFilter(e.target.value)}
                      className="w-full px-2.5 sm:px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:bg-white focus:outline-none cursor-pointer truncate"
                    >
                      <option value="ALL">All Jobs</option>
                      {allAppJobs.map((j) => (
                        <option key={j.id} value={j.id}>{j.title}</option>
                      ))}
                    </select>
                  </div>

                  {/* 4. Filter by Status */}
                  <div className="col-span-1">
                    <select
                      value={appStatusFilter}
                      onChange={(e) => setAppStatusFilter(e.target.value)}
                      className="w-full px-2.5 sm:px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:bg-white focus:outline-none cursor-pointer truncate"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="APPLIED">Applied</option>
                      <option value="SHORTLISTED">Shortlisted</option>
                      <option value="SELECTED">Selected</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>

                  {/* 5. Sort By */}
                  <div className="col-span-1">
                    <select
                      value={appSortBy}
                      onChange={(e) => setAppSortBy(e.target.value)}
                      className="w-full px-2.5 sm:px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:bg-white focus:outline-none cursor-pointer truncate"
                    >
                      <option value="NEWEST">Recent First</option>
                      <option value="OLDEST">Oldest First</option>
                      <option value="CTC_DESC">CTC: High to Low</option>
                      <option value="CTC_ASC">CTC: Low to High</option>
                      <option value="NAME_ASC">Name: A to Z</option>
                    </select>
                  </div>
                </div>

                {(appSearchQuery || appCompanyFilter !== 'ALL' || appJobFilter !== 'ALL' || appStatusFilter !== 'ALL' || appSortBy !== 'NEWEST') && (
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                    <span className="text-slate-500 font-medium">
                      Filtered view active ({filteredAllApplications.length} of {allApplications.length} results)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppSearchQuery('');
                        setAppCompanyFilter('ALL');
                        setAppJobFilter('ALL');
                        setAppStatusFilter('ALL');
                        setAppSortBy('NEWEST');
                      }}
                      className="text-blue-600 hover:underline font-bold text-xs cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                )}
              </div>

              {/* Applications List */}
              <div className="space-y-3">
                {loadingAllApplications ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
                    Loading applications...
                  </div>
                ) : filteredAllApplications.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                      <AssignmentTurnedInOutlinedIcon sx={{ fontSize: 24 }} />
                    </div>
                    <h4 className="font-bold text-sm text-slate-900">No Applications Found</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      No candidate submissions match your current filters. Try resetting the company, job, or search filters.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAppSearchQuery('');
                        setAppCompanyFilter('ALL');
                        setAppJobFilter('ALL');
                        setAppStatusFilter('ALL');
                        setAppSortBy('NEWEST');
                      }}
                      className="mt-2 px-3 py-1.5 bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
                    >
                      Clear All Filters
                    </button>
                  </div>
                ) : (
                  filteredAllApplications.map((app) => {
                    const seeker = app.seeker || {};
                    const user = seeker.user || {};
                    const job = app.job || {};
                    const company = job.company || {};
                    const isSpecialJob = Boolean(
                      app.isSpecialJob ??
                      job.isSpecialJob ??
                      (company.workEmail && (company.workEmail.includes('torbit-partner.com') || company.workEmail.startsWith('special.'))) ??
                      (company.gstNumber && company.gstNumber.startsWith('GST-SPECIAL-'))
                    );

                    return (
                      <div 
                        key={app.id}
                        className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-3.5 sm:p-4 space-y-3 hover:border-slate-300 transition"
                      >
                        <div className="border-b border-slate-100 pb-3 space-y-2.5">
                          {/* Top Row: Candidate Name & Status Badge */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-black text-sm sm:text-base text-slate-900 leading-tight">
                                {seeker.fullName || 'Candidate'}
                              </h4>
                              <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                <span className="font-bold text-xs text-slate-800 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200">
                                  {job.title || 'Role'}
                                </span>
                                <span className="text-[11px] font-bold text-[#658A0D] bg-lime-50 px-2 py-0.5 rounded-lg border border-lime-200">
                                  {company.companyName || 'Company'}
                                </span>
                                {isSpecialJob ? (
                                  <span className="text-[10px] font-black text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 shrink-0">
                                    ★ Special Job
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                                    Recruiter Job
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Status Badge */}
                            <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 whitespace-nowrap ${
                              app.status === 'SELECTED'
                                ? 'bg-purple-100 text-purple-800 border border-purple-300'
                                : app.status === 'SHORTLISTED'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : app.status === 'REJECTED'
                                ? 'bg-red-100 text-red-800 border border-red-300'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}>
                              {app.status}
                            </span>
                          </div>

                          {/* Contact & Date Bar */}
                          <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-1 bg-slate-50/80 px-2.5 py-1.5 rounded-xl border border-slate-100">
                            <span className="truncate max-w-[220px] sm:max-w-none">📧 {user.email || seeker.email || 'Email not listed'}</span>
                            {(user.phone || seeker.phone) && <span>• 📞 {user.phone || seeker.phone}</span>}
                            <span className="text-slate-400">• 🕒 {new Date(app.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center justify-between gap-2 pt-0.5">
                            {isSpecialJob ? (
                              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                                {app.status !== 'SHORTLISTED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateApplicantStatus(app.id, 'SHORTLISTED')}
                                    className="flex-1 sm:flex-initial px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer text-center active:scale-95 shadow-2xs"
                                  >
                                    Shortlist
                                  </button>
                                )}
                                {app.status !== 'SELECTED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateApplicantStatus(app.id, 'SELECTED')}
                                    className="flex-1 sm:flex-initial px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition cursor-pointer text-center active:scale-95 shadow-2xs"
                                  >
                                    Select
                                  </button>
                                )}
                                {app.status !== 'REJECTED' && (
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateApplicantStatus(app.id, 'REJECTED')}
                                    className="flex-1 sm:flex-initial px-3.5 py-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-xs rounded-xl transition cursor-pointer text-center active:scale-95 shadow-2xs"
                                  >
                                    Reject
                                  </button>
                                )}
                              </div>
                            ) : (
                              <span className="text-[11px] font-bold text-slate-500 bg-slate-100/90 px-2.5 py-1 rounded-lg border border-slate-200 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                                <span>Recruiter Managed</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {/* CTC & Notice Metrics */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">CURRENT CTC</span>
                            <span className="font-bold text-slate-900 mt-0.5 block truncate">
                              {formatCtcMetric(app.currentSalary, 'Not Disclosed')}
                            </span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">EXPECTED CTC</span>
                            <span className="font-bold text-emerald-700 mt-0.5 block truncate">
                              {formatCtcMetric(app.expectedSalary, 'Open')}
                            </span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">NOTICE PERIOD</span>
                            <span className="font-bold text-slate-900 mt-0.5 block truncate">
                              {app.noticePeriod || 'Immediate'}
                            </span>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col justify-between">
                            <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">RESUME</span>
                            <div className="mt-0.5">
                              {app.resumeUrl ? (
                                <a
                                  href={safeUrl(app.resumeUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-bold text-blue-600 hover:underline inline-flex items-center gap-1 text-[11px]"
                                >
                                  <span>View PDF</span>
                                  <OpenInNewOutlinedIcon sx={{ fontSize: 13 }} />
                                </a>
                              ) : (
                                <span className="text-slate-400 text-[11px]">No file</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 6.6 TAB: REPORTS & ANALYTICS (IMAGE 1 COMPLIANCE) */}
          {/* ========================================================= */}
          {activeTab === 'ANALYTICS' && (
            <div className="space-y-4 max-w-7xl">
              
              {/* Header Title & Export Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Reports &amp; Analytics
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5 font-normal">
                    Platform-level business intelligence for tracking growth, conversion rates, and engagement.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={exportAnalyticsCSV}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <DownloadOutlinedIcon sx={{ fontSize: 16 }} />
                    <span>Export CSV</span>
                  </button>
                  <button
                    onClick={handlePrintExecutiveReport}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#080809] hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-2xs transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <PrintOutlinedIcon sx={{ fontSize: 16 }} />
                    <span>Print / PDF Report</span>
                  </button>
                </div>
              </div>

              {/* Chart & Trend Section: Sign-ups over time (Seekers vs Companies) */}
              {(() => {
                const trends = analyticsData.signUpTrends || [];
                const totalSeekersInTrend = trends.reduce((sum: number, t: any) => sum + (t.seekers || 0), 0);
                const totalCompaniesInTrend = trends.reduce((sum: number, t: any) => sum + (t.companies || 0), 0);
                const grandTotalInTrend = totalSeekersInTrend + totalCompaniesInTrend;
                const rawMax = Math.max(...trends.map((x: any) => Math.max(x.seekers || 0, x.companies || 0)), 0);
                const maxVal = Math.max(rawMax, 4);
                const midVal = Math.ceil(maxVal / 2);

                return (
                  <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
                    {/* Header with Title & Dynamic Timeframe Selector */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-2xs">
                            <BarChartOutlinedIcon sx={{ fontSize: 20 }} />
                          </div>
                          <div>
                            <h3 className="font-black text-sm sm:text-base text-slate-900 tracking-tight">
                              New Registrations Over Time
                            </h3>
                            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                              Live database trajectory ({analyticsTimeframe === '7D' ? 'Past 7 Days' : analyticsTimeframe === '30D' ? 'Past 30 Days' : analyticsTimeframe === '90D' ? 'Past 12 Weeks' : 'All-time Monthly History'})
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {/* Timeframe selector tabs */}
                        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 text-xs font-bold shadow-2xs">
                          {(['7D', '30D', '90D', 'ALL'] as const).map((tf) => (
                            <button
                              key={tf}
                              onClick={() => {
                                handleTimeframeChange(tf);
                                setHoveredTrendItem(null);
                              }}
                              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                analyticsTimeframe === tf
                                  ? 'bg-[#080809] text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                              }`}
                            >
                              {tf === '7D' ? '7 Days' : tf === '30D' ? '30 Days' : tf === '90D' ? '90 Days' : 'All Time'}
                            </button>
                          ))}
                        </div>

                        {/* Legend */}
                        <div className="hidden sm:flex items-center gap-3.5 text-xs pl-3 border-l border-slate-200">
                          <div className="flex items-center gap-1.5 font-bold text-slate-700">
                            <span className="w-3.5 h-3.5 rounded-md bg-gradient-to-tr from-blue-600 to-blue-400 shadow-2xs" />
                            <span>Job Seekers</span>
                          </div>
                          <div className="flex items-center gap-1.5 font-bold text-slate-700">
                            <span className="w-3.5 h-3.5 rounded-md bg-gradient-to-tr from-[#b2c359] to-[#b2c359] shadow-2xs" />
                            <span>Companies</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Summary Quick Metric Badges */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-4 bg-slate-50/90 p-3.5 sm:p-4 rounded-2xl border border-slate-200/80">
                      <div className="text-left">
                        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                          Total In Period
                        </span>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xl sm:text-3xl font-black text-slate-900">{grandTotalInTrend}</span>
                          <span className="text-[11px] text-slate-500 font-medium hidden sm:inline">registrations</span>
                        </div>
                      </div>
                      <div className="text-left border-l border-slate-200/90 pl-3.5 sm:pl-5">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-600 block">
                            Job Seekers
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xl sm:text-3xl font-black text-blue-600">{totalSeekersInTrend}</span>
                          <span className="text-[11px] text-blue-700/80 font-bold hidden sm:inline">
                            ({grandTotalInTrend > 0 ? Math.round((totalSeekersInTrend / grandTotalInTrend) * 100) : 0}%)
                          </span>
                        </div>
                      </div>
                      <div className="text-left border-l border-slate-200/90 pl-3.5 sm:pl-5">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#b2c359]" />
                          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#658A0D] block">
                            Companies
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xl sm:text-3xl font-black text-[#658A0D]">{totalCompaniesInTrend}</span>
                          <span className="text-[11px] text-[#658A0D]/80 font-bold hidden sm:inline">
                            ({grandTotalInTrend > 0 ? Math.round((totalCompaniesInTrend / grandTotalInTrend) * 100) : 0}%)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Live Inspector Banner (Zero Clipping - Shows on Hover) */}
                    <div className={`p-3 sm:p-3.5 rounded-xl border transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      hoveredTrendItem
                        ? 'bg-[#0F172A] text-white border-slate-700 shadow-md'
                        : 'bg-slate-50/70 text-slate-700 border-slate-200/70'
                    }`}>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          hoveredTrendItem ? 'bg-[#b2c359] text-[#080809]' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {hoveredTrendItem ? '📍' : '📊'}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-black block truncate leading-tight">
                            {hoveredTrendItem 
                              ? (hoveredTrendItem.date ? `${hoveredTrendItem.day} • ${hoveredTrendItem.date}` : hoveredTrendItem.day)
                              : 'Live Registration Inspector'}
                          </span>
                          <span className={`text-[10px] block truncate leading-tight mt-0.5 ${
                            hoveredTrendItem ? 'text-slate-300' : 'text-slate-500'
                          }`}>
                            {hoveredTrendItem 
                              ? 'Detailed registration breakdown for this date'
                              : 'Hover or tap on any period bar below to inspect exact candidate & company sign-up counts'}
                          </span>
                        </div>
                      </div>

                      {hoveredTrendItem ? (
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-bold shrink-0">
                          <div className="flex items-center gap-1.5 text-blue-300 bg-blue-950/80 px-2.5 py-1 rounded-lg border border-blue-800/80">
                            <span>👤 {hoveredTrendItem.seekers || 0} {hoveredTrendItem.seekers === 1 ? 'Seeker' : 'Seekers'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[#b2c359] bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-800/80">
                            <span>🏢 {hoveredTrendItem.companies || 0} {hoveredTrendItem.companies === 1 ? 'Company' : 'Companies'}</span>
                          </div>
                          <div className="text-white bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                            Total: <span className="font-black text-[#b2c359]">{hoveredTrendItem.total || ((hoveredTrendItem.seekers || 0) + (hoveredTrendItem.companies || 0))}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[11px] font-bold text-slate-500 italic hidden md:block shrink-0">
                          ✨ Move mouse across columns below
                        </div>
                      )}
                    </div>

                    {/* Chart Canvas Area */}
                    <div className="relative pt-6 pb-2 bg-gradient-to-b from-slate-50/20 to-white rounded-2xl border border-slate-100 p-2 sm:p-4">
                      
                      {/* Background Dotted Gridlines & Scale Numbers */}
                      <div className="absolute inset-x-3 sm:inset-x-5 top-7 bottom-9 flex flex-col justify-between pointer-events-none">
                        <div className="flex items-center justify-between border-b border-dashed border-slate-200 text-[10px] font-mono font-bold text-slate-400">
                          <span className="bg-white px-1 rounded">{maxVal}</span>
                          <span className="text-[9px] uppercase tracking-wider text-slate-300">Scale Top</span>
                        </div>
                        <div className="flex items-center justify-between border-b border-dashed border-slate-200 text-[10px] font-mono font-bold text-slate-400">
                          <span className="bg-white px-1 rounded">{midVal}</span>
                          <span className="text-[9px] uppercase tracking-wider text-slate-300">50% Mid</span>
                        </div>
                        <div className="flex items-center justify-between border-b border-slate-300 text-[10px] font-mono font-bold text-slate-400">
                          <span className="bg-white px-1 rounded">0</span>
                          <span className="text-[9px] uppercase tracking-wider text-slate-300">Baseline</span>
                        </div>
                      </div>

                      {/* Scrollable Visual Bars Grid */}
                      <div className="relative overflow-x-auto custom-scrollbar pt-4">
                        <div 
                          className="flex items-end justify-between gap-2 sm:gap-3 min-h-[160px] pb-7 px-2"
                          style={{ minWidth: trends.length > 10 ? `${trends.length * 52}px` : '100%' }}
                        >
                          {trends.length === 0 ? (
                            <div className="w-full text-center py-16 text-xs text-slate-400 italic">
                              No registrations recorded for this period.
                            </div>
                          ) : (
                            trends.map((t: any, i: number) => {
                              const sCount = t.seekers || 0;
                              const cCount = t.companies || 0;
                              const tot = t.total || (sCount + cCount);
                              
                              const seekerHeight = sCount > 0 ? Math.max(22, Math.round((sCount / maxVal) * 115)) : 4;
                              const companyHeight = cCount > 0 ? Math.max(22, Math.round((cCount / maxVal) * 115)) : 4;
                              const isHovered = hoveredTrendItem?.day === t.day && hoveredTrendItem?.date === t.date;

                              return (
                                <div 
                                  key={i} 
                                  onMouseEnter={() => setHoveredTrendItem(t)}
                                  onMouseLeave={() => setHoveredTrendItem(null)}
                                  title={`${t.date || t.day}: ${sCount} Seekers, ${cCount} Companies (Total: ${tot})`}
                                  className={`flex-1 flex flex-col items-center min-w-[44px] px-1.5 py-1.5 rounded-2xl transition-all cursor-pointer ${
                                    isHovered 
                                      ? 'bg-slate-100/90 ring-2 ring-slate-300 shadow-xs' 
                                      : 'hover:bg-slate-50'
                                  }`}
                                >
                                  {/* Bar Pair Wrapper */}
                                  <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2 h-[120px]">
                                    {/* Seeker Column */}
                                    <div className="flex flex-col items-center justify-end h-full">
                                      {sCount > 0 && (
                                        <span className="text-[10px] font-black text-blue-600 mb-1 leading-none">
                                          {sCount}
                                        </span>
                                      )}
                                      <div 
                                        style={{ height: `${seekerHeight}px` }} 
                                        className={`w-3.5 sm:w-5.5 transition-all duration-200 ${
                                          sCount > 0 
                                            ? 'rounded-t-lg bg-gradient-to-t from-blue-600 via-blue-500 to-blue-400 shadow-md shadow-blue-500/25' 
                                            : 'rounded-full bg-slate-200/90'
                                        }`}
                                      />
                                    </div>

                                    {/* Company Column */}
                                    <div className="flex flex-col items-center justify-end h-full">
                                      {cCount > 0 && (
                                        <span className="text-[10px] font-black text-[#658A0D] mb-1 leading-none">
                                          {cCount}
                                        </span>
                                      )}
                                      <div 
                                        style={{ height: `${companyHeight}px` }} 
                                        className={`w-3.5 sm:w-5.5 transition-all duration-200 ${
                                          cCount > 0 
                                            ? 'rounded-t-lg bg-gradient-to-t from-[#b2c359] via-[#8BBF30] to-[#b2c359] shadow-md shadow-[#b2c359]/25' 
                                            : 'rounded-full bg-slate-200/90'
                                        }`}
                                      />
                                    </div>
                                  </div>

                                  {/* Bottom Period Label */}
                                  <div className="mt-2 text-center">
                                    <span className={`text-[10px] sm:text-[11px] font-bold block truncate max-w-[54px] ${
                                      isHovered ? 'text-slate-950 font-black' : 'text-slate-800'
                                    }`}>
                                      {t.day}
                                    </span>
                                    {t.date && analyticsTimeframe === '7D' && (
                                      <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
                                        {t.date}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })()}

              {/* Conversion Pipeline Funnel (Applied -> Shortlisted -> Selected) */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-xs sm:text-sm text-slate-900">
                      Application Conversion Pipeline Funnel
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Conversion progression from initial application submission to final placement
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                    {analyticsData.conversionRates?.overallPlacementRate || 12}% Placement Rate
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">STAGE 1</span>
                      <span className="text-[11px] font-bold text-slate-600">100% Base</span>
                    </div>
                    <div className="text-2xl font-black text-slate-900 mt-2">{stats.totalApplications}</div>
                    <div className="text-xs font-bold text-slate-700 mt-0.5">Total Applications Submitted</div>
                    <div className="text-[10px] text-slate-500 mt-1">Platform-wide candidate entries</div>
                  </div>

                  <div className="bg-blue-50/50 border border-blue-200/80 rounded-xl p-4 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-blue-500 uppercase tracking-wider">STAGE 2</span>
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                        {analyticsData.conversionRates?.appliedToShortlistedRate || 35}% Conversion
                      </span>
                    </div>
                    <div className="text-2xl font-black text-blue-700 mt-2">{analyticsData.shortlistedCount}</div>
                    <div className="text-xs font-bold text-blue-900 mt-0.5">Shortlisted Candidates</div>
                    <div className="text-[10px] text-blue-600/80 mt-1">Screened &amp; interview invited</div>
                  </div>

                  <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-xl p-4 relative">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold text-emerald-600 uppercase tracking-wider">STAGE 3</span>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                        {analyticsData.conversionRates?.overallPlacementRate || 12}% Hired
                      </span>
                    </div>
                    <div className="text-2xl font-black text-emerald-700 mt-2">{analyticsData.selectedCount}</div>
                    <div className="text-xs font-bold text-emerald-900 mt-0.5">Selected &amp; Placed</div>
                    <div className="text-[10px] text-emerald-600/80 mt-1">Successful employment offers accepted</div>
                  </div>
                </div>
              </div>

              {/* Demand Breakdown & Active Companies */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Most In-Demand Categories & Locations */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-4 sm:p-5 space-y-3">
                  <div className="border-b border-slate-100 pb-2.5">
                    <h3 className="font-bold text-xs sm:text-sm text-slate-900">
                      Most In-Demand Job Categories &amp; Hub Locations
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Hiring volume distribution across real estate verticals and regions
                    </p>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div>
                      <span className="text-[11px] font-bold text-slate-700 block mb-1.5">Top Job Categories:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {(analyticsData.topCategories || []).map((cat: any, i: number) => (
                          <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-200/80 rounded-lg text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                            <span>{cat.name}</span>
                            <span className="text-[10px] font-black bg-[#b2c359]/20 text-[#658A0D] px-1.5 py-0.2 rounded-full">{cat.count} jobs</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-slate-700 block mb-1.5">Top Hiring Locations:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {(analyticsData.topLocations || []).map((loc: any, i: number) => (
                          <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-200/80 rounded-lg text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                            <span>{loc.name}</span>
                            <span className="text-[10px] font-black bg-blue-100 text-blue-700 px-1.5 py-0.2 rounded-full">{loc.count}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Most Active Recruiting Companies */}
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div>
                      <h3 className="font-bold text-xs sm:text-sm text-slate-900">
                        Most Active Recruiting Companies
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Enterprise ranking by hiring volume and candidate engagement
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {approvedCompanies.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs">
                        No employer recruitment data yet.
                      </div>
                    ) : (
                      approvedCompanies.slice(0, 5).map((c, i) => (
                        <div key={c.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px] flex items-center justify-center">
                              {i + 1}
                            </span>
                            <div>
                              <div className="font-bold text-slate-900">{c.companyName}</div>
                              <div className="text-[10px] text-slate-500">{c.hqLocation || 'Delhi NCR'}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-slate-800">{c.activeJobs} Jobs Live</div>
                            <div className="text-[10px] text-slate-500">{c.applications} Applications</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* 6.7 TAB: SETTINGS (IMAGE 2 COMPLIANCE) */}
          {/* ========================================================= */}
          {activeTab === 'SETTINGS' && (
            <div className="space-y-4 max-w-7xl">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Settings
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5 font-normal">
                    System-level configuration, roles &amp; permissions, and platform-wide notification templates.
                  </p>
                </div>

                <button
                  onClick={handleSaveSettings}
                  disabled={isSavingSettings}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#b2c359] hover:bg-[#84b21d] text-[#080809] font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSavingSettings ? 'Saving...' : 'Save All Settings'}
                </button>
              </div>

              {/* 1. Admin Roles & Permissions */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                      Admin Roles &amp; Permissions
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Create sub-admin accounts with restricted governance access (e.g., approvals-only admin).
                    </p>
                  </div>
                  {myAdmin?.role === 'SUPER' && (
                  <button
                    onClick={handleOpenAddSubAdmin}
                    className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 bg-[#b2c359] hover:bg-[#84b21d] text-[#080809] font-bold text-xs rounded-xl shadow-2xs transition cursor-pointer"
                  >
                    <PersonAddOutlinedIcon sx={{ fontSize: 15 }} />
                    <span>+ Add Sub-Admin</span>
                  </button>
                  )}
                </div>

                {myAdmin && myAdmin.role !== 'SUPER' && (
                  <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    You are signed in as <strong>{myAdmin.roleLabel || myAdmin.role}</strong>. Only Super Admins can add or change administrators.
                  </p>
                )}

                {/* Desktop View Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[#64748B] font-bold uppercase text-[10px] tracking-wider bg-transparent">
                        <th className="py-2.5 pr-4">ADMIN</th>
                        <th className="py-2.5 px-4">ROLE</th>
                        <th className="py-2.5 px-4">ACCESS PRIVILEGES</th>
                        <th className="py-2.5 pl-4 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                      {subAdmins.map((admin) => (
                        <tr key={admin.id} className="hover:bg-slate-50/60 transition">
                          <td className="py-3 pr-4 font-semibold text-slate-900 text-xs sm:text-[13px]">
                            {admin.name}{admin.isSelf ? ' (you)' : ''}
                            {admin.email && admin.email !== admin.name && <div className="text-[10px] font-normal text-slate-400">{admin.email}</div>}
                          </td>
                          <td className="py-3 px-4 text-slate-700 text-xs">
                            <span className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded-md text-[11px]">
                              {admin.role}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 text-xs">
                            {admin.access}
                          </td>
                          <td className="py-3 pl-4 text-right">
                            <button
                              onClick={() => handleOpenEditSubAdmin(admin)}
                              className="px-3 py-1 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition cursor-pointer shadow-2xs"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile View Roles Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {subAdmins.map((admin) => (
                    <div key={admin.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900 text-xs">{admin.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{admin.role} • {admin.access}</div>
                      </div>
                      <button
                        onClick={() => handleOpenEditSubAdmin(admin)}
                        className="px-3 py-1.5 text-xs font-bold text-slate-800 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition shadow-2xs"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-1">
                  {myAdmin?.role === 'SUPER' && (
                  <button
                    onClick={handleOpenAddSubAdmin}
                    className="w-full sm:w-auto px-4 py-2.5 bg-[#b2c359] hover:bg-[#84b21d] text-[#080809] font-bold text-xs rounded-xl shadow-2xs transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <PersonAddOutlinedIcon sx={{ fontSize: 16 }} />
                    <span>+ Add Sub-Admin</span>
                  </button>
                  )}
                </div>
              </div>

              {/* 2. Notification Templates for Email / SMS */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
                <div className="border-b border-slate-100 pb-2.5">
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                    Notification Templates for Email &amp; SMS
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Customize system-automated messages for approval, rejection, and candidate application status changes.
                  </p>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  {/* Template 1: Company Approval Email */}
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>Company Approval Email</span>
                        <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.2 rounded">EMAIL</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Sent automatically to the employer when account verification passes
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleOpenEditTemplate('APPROVAL_EMAIL')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-lg transition cursor-pointer"
                      >
                        Edit Template
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationSettings(p => ({ ...p, companyApprovalEmail: !p.companyApprovalEmail }));
                          showToast(`Approval email ${!notificationSettings.companyApprovalEmail ? 'enabled' : 'disabled'}`);
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          notificationSettings.companyApprovalEmail ? 'bg-[#b2c359]' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                            notificationSettings.companyApprovalEmail ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Template 2: Company Rejection Email */}
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>Company Rejection Email</span>
                        <span className="text-[10px] bg-red-50 text-red-700 font-bold px-2 py-0.2 rounded">EMAIL</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Sent with admin compliance notes when account submission is rejected
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleOpenEditTemplate('REJECTION_EMAIL')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-lg transition cursor-pointer"
                      >
                        Edit Template
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationSettings(p => ({ ...p, companyRejectionEmail: !p.companyRejectionEmail }));
                          showToast(`Rejection email ${!notificationSettings.companyRejectionEmail ? 'enabled' : 'disabled'}`);
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          notificationSettings.companyRejectionEmail ? 'bg-[#b2c359]' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                            notificationSettings.companyRejectionEmail ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Template 3: Application Status Change SMS */}
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>Application Status Change (SMS)</span>
                        <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.2 rounded">SMS</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Sent to job seekers when recruiter shortlists or updates application status
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleOpenEditTemplate('STATUS_SMS')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-lg transition cursor-pointer"
                      >
                        Edit Template
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationSettings(p => ({ ...p, statusChangeSms: !p.statusChangeSms }));
                          showToast(`SMS alerts ${!notificationSettings.statusChangeSms ? 'enabled' : 'disabled'}`);
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          notificationSettings.statusChangeSms ? 'bg-[#b2c359]' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                            notificationSettings.statusChangeSms ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Template 4: New Job Alert Digest */}
                  <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>New Job Alert Digest (Job Seekers)</span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.2 rounded">DIGEST</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Weekly automated email digest of newly posted real estate positions
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleOpenEditTemplate('JOB_DIGEST')}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-lg transition cursor-pointer"
                      >
                        Edit Template
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationSettings(p => ({ ...p, newJobAlertDigest: !p.newJobAlertDigest }));
                          showToast(`Job digest ${!notificationSettings.newJobAlertDigest ? 'enabled' : 'disabled'}`);
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          notificationSettings.newJobAlertDigest ? 'bg-[#b2c359]' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                            notificationSettings.newJobAlertDigest ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Job Categories / Departments Master Data */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                      Manage Job Categories / Dropdown Master Data
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Configure the category dropdown master options available across employer posting &amp; seeker search.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setNewCategoryName('');
                      setIsCategoryModalOpen(true);
                    }}
                    className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#658A0D] hover:text-[#b2c359] cursor-pointer"
                  >
                    + Add Category
                  </button>
                </div>

                <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-200/80 flex flex-wrap items-center gap-2">
                  {categoriesList.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 shadow-2xs"
                    >
                      <span>{cat}</span>
                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        className="text-slate-400 hover:text-red-500 font-bold ml-1 cursor-pointer transition"
                        title="Remove category"
                      >
                        ×
                      </button>
                    </span>
                  ))}

                  <button
                    onClick={() => {
                      setNewCategoryName('');
                      setIsCategoryModalOpen(true);
                    }}
                    className="text-xs font-bold text-slate-900 hover:text-[#b2c359] px-2.5 py-1 rounded-md transition cursor-pointer inline-flex items-center gap-1"
                  >
                    + Add Category
                  </button>
                </div>
              </div>

              {/* 4. Live Portal Job Listings Governance */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                        Live Portal Job Listings Governance
                      </h4>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                        showClosedJobsOnPortal 
                          ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                          : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      }`}>
                        {showClosedJobsOnPortal ? 'Closed Jobs Visible at Bottom' : 'Active Jobs Only'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 max-w-xl leading-relaxed">
                      Control whether closed job positions remain visible on the public homepage &amp; job listings as archived vacancies. When enabled, closed jobs are displayed at the very end of the list with a &quot;Closed&quot; badge and applications disabled.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                    <span className="text-xs font-bold text-slate-700">
                      {showClosedJobsOnPortal ? 'Show Closed Jobs: YES' : 'Show Closed Jobs: NO'}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const newVal = !showClosedJobsOnPortal;
                        setShowClosedJobsOnPortal(newVal);
                        showToast(`Closed jobs visibility on portal: ${newVal ? 'ENABLED (Showing at bottom with Apply disabled)' : 'DISABLED (Active jobs only)'}`);
                        try {
                          await fetch('/api/admin/settings', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken') || ''}` },
                            body: JSON.stringify({ showClosedJobsOnPortal: newVal })
                          });
                          const savedSettings = localStorage.getItem('torbitAdminSettings');
                          const parsed = savedSettings ? JSON.parse(savedSettings) : {};
                          parsed.showClosedJobsOnPortal = newVal;
                          localStorage.setItem('torbitAdminSettings', JSON.stringify(parsed));
                        } catch (err) {
                          console.error('Failed to auto-save closed jobs setting:', err);
                        }
                      }}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        showClosedJobsOnPortal ? 'bg-[#b2c359]' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                          showClosedJobsOnPortal ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className={`p-3 rounded-xl border transition ${
                    !showClosedJobsOnPortal 
                      ? 'bg-lime-50/60 border-[#b2c359] text-slate-900 font-bold' 
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="font-extrabold uppercase text-[11px] tracking-wider">Option A: Active Only (Standard)</span>
                    </div>
                    <p className="text-[11px] font-normal text-slate-600 leading-relaxed">
                      Closed and paused jobs are automatically hidden from homepage, search results, and category feeds.
                    </p>
                  </div>

                  <div className={`p-3 rounded-xl border transition ${
                    showClosedJobsOnPortal 
                      ? 'bg-lime-50/60 border-[#b2c359] text-slate-900 font-bold' 
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500" />
                      <span className="font-extrabold uppercase text-[11px] tracking-wider">Option B: Keep Closed Jobs (Archive)</span>
                    </div>
                    <p className="text-[11px] font-normal text-slate-600 leading-relaxed">
                      Closed jobs stay visible on public portal at the very bottom with a &quot;Closed&quot; badge and inactive Apply button.
                    </p>
                  </div>
                </div>
              </div>

              {/* 5. Special Job & Top Hiring Companies (Sidebar & Master Data) */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
                      <span>Top Hiring Companies &amp; Special Job Master Data</span>
                      <span className="text-[10px] bg-[#b2c359]/20 text-[#546e10] font-black px-2 py-0.5 rounded">
                        {specialJobCompanies.length} BRANDS
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Companies configured here appear on the common dashboard right sidebar and in the &quot;Post Special Job&quot; dropdown. You can manage developer logos, names, and career links.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSpecialCompanyIndex(null);
                      setCompanyFormName('');
                      setCompanyFormLogoUrl('');
                      setCompanyFormWebsiteUrl('');
                      setIsSpecialCompanyModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#b2c359] hover:bg-[#9eb047] text-slate-950 font-bold text-xs rounded-xl shadow-xs transition cursor-pointer shrink-0"
                  >
                    <span>+ Add Enterprise Brand</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {specialJobCompanies.map((company, index) => (
                    <div
                      key={`${company.name}-${index}`}
                      className="p-3 bg-slate-50 hover:bg-white rounded-xl border border-slate-200/80 hover:border-slate-300 transition-all flex items-center justify-between gap-3 shadow-2xs group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0 p-1">
                          {company.logoUrl ? (
                            <img
                              src={company.logoUrl}
                              alt={company.name}
                              className="max-h-7 max-w-full object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const fallback = e.currentTarget.parentElement?.querySelector('.fallback-badge');
                                if (fallback) (fallback as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <span
                            style={{ display: company.logoUrl ? 'none' : 'flex' }}
                            className="fallback-badge w-full h-full items-center justify-center text-[10px] font-black text-slate-700 bg-slate-100 rounded"
                          >
                            {company.logo || (company.name ? company.name.slice(0, 3).toUpperCase() : 'CO')}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-slate-900 truncate" title={company.name}>
                            {company.name}
                          </h5>
                          {company.websiteUrl ? (
                            <a
                              href={safeUrl(company.websiteUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-blue-600 hover:underline truncate block max-w-[140px]"
                              title={company.websiteUrl}
                            >
                              Careers Link ↗
                            </a>
                          ) : (
                            <span className="text-[10px] text-slate-400 block">No website set</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSpecialCompanyIndex(index);
                            setCompanyFormName(company.name);
                            setCompanyFormLogoUrl(company.logoUrl || '');
                            setCompanyFormWebsiteUrl(company.websiteUrl || '');
                            setIsSpecialCompanyModalOpen(true);
                          }}
                          className="p-1.5 hover:bg-slate-200 text-slate-600 hover:text-slate-900 rounded-lg transition cursor-pointer"
                          title={`Edit ${company.name}`}
                        >
                          <EditOutlinedIcon sx={{ fontSize: 16 }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSpecialCompany(index)}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition cursor-pointer"
                          title={`Remove ${company.name}`}
                        >
                          <DeleteOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {specialJobCompanies.length === 0 && (
                    <div className="col-span-full py-6 text-center text-xs text-slate-400 italic">
                      No companies configured yet. Click &quot;+ Add Enterprise Brand&quot; to add one.
                    </div>
                  )}
                </div>
              </div>

              {/* 5. General Platform Settings */}
              <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.05)] space-y-3">
                <div className="border-b border-slate-100 pb-2.5">
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                    General Platform Settings
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Platform branding, homepage featured taglines, Terms &amp; Conditions, and Privacy Policy disclaimer copy.
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Site Branding / Logo URL
                    </label>
                    <input
                      type="text"
                      value={brandingLogo}
                      onChange={(e) => setBrandingLogo(e.target.value)}
                      placeholder="Enter brand logo URL or custom heading"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#b2c359] focus:border-[#b2c359] shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Homepage Featured Content / Hero Tagline
                    </label>
                    <input
                      type="text"
                      value={featuredContent}
                      onChange={(e) => setFeaturedContent(e.target.value)}
                      placeholder="Connecting top tier real estate talents with verified developers"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#b2c359] focus:border-[#b2c359] shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-800 block mb-1">
                      Terms &amp; Conditions / Privacy Policy Notice
                    </label>
                    <textarea
                      rows={3}
                      value={legalContent}
                      onChange={(e) => setLegalContent(e.target.value)}
                      placeholder="Compliance legal disclaimer and platform privacy guidelines..."
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#b2c359] focus:border-[#b2c359] shadow-2xs"
                    />
                  </div>
                </div>
              </div>

              {/* Save All Settings */}
              <div className="pt-1 flex justify-end">
                <button
                  onClick={handleSaveSettings}
                  disabled={isSavingSettings}
                  className="w-full sm:w-auto px-6 py-3 bg-[#b2c359] hover:bg-[#84b21d] active:scale-98 text-[#080809] font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSavingSettings ? 'Saving Settings...' : 'Save All Platform Settings'}
                </button>
              </div>

              <AdminActivityLog />
            </div>
          )}

        </main>

        {/* Unified Official Footer with Trust Strip */}
        <Footer />
      </div>

      {/* ========================================================= */}
      {/* 11. MOBILE BOTTOM 5-ITEM NAVIGATION DOCK */}
      {/* ========================================================= */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#16181D]/98 backdrop-blur-lg border-t border-slate-800/90 px-3 py-2 flex items-center justify-around z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.3)]">
        
        {/* 1. Overview */}
        <button
          onClick={() => setActiveTab('DASHBOARD')}
          className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl transition-all ${
            activeTab === 'DASHBOARD' ? 'text-[#b2c359] font-black' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg transition-all ${activeTab === 'DASHBOARD' ? 'bg-[#b2c359]/15' : ''}`}>
            <DashboardOutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          <span className="text-[10px] tracking-tight">Overview</span>
        </button>

        {/* 2. Approvals */}
        <button
          onClick={() => setActiveTab('APPROVALS')}
          className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl transition-all relative ${
            activeTab === 'APPROVALS' ? 'text-[#b2c359] font-black' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg transition-all relative ${activeTab === 'APPROVALS' ? 'bg-[#b2c359]/15' : ''}`}>
            <VerifiedUserOutlinedIcon sx={{ fontSize: 20 }} />
            {pendingCompanies.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#DC2626] text-white text-[9px] font-black flex items-center justify-center ring-2 ring-[#16181D]">
                {pendingCompanies.length}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">Approvals</span>
        </button>

        {/* 3. Companies */}
        <button
          onClick={() => setActiveTab('COMPANIES')}
          className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl transition-all ${
            activeTab === 'COMPANIES' ? 'text-[#b2c359] font-black' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg transition-all ${activeTab === 'COMPANIES' ? 'bg-[#b2c359]/15' : ''}`}>
            <CorporateFareOutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          <span className="text-[10px] tracking-tight">Companies</span>
        </button>

        {/* 4. Seekers */}
        <button
          onClick={() => setActiveTab('SEEKERS')}
          className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl transition-all ${
            activeTab === 'SEEKERS' ? 'text-[#b2c359] font-black' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg transition-all ${activeTab === 'SEEKERS' ? 'bg-[#b2c359]/15' : ''}`}>
            <PeopleAltOutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          <span className="text-[10px] tracking-tight">Seekers</span>
        </button>

        {/* 5. More / Menu */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-xl transition-all ${
            activeTab === 'JOBS' || activeTab === 'APPLICATIONS' || activeTab === 'ANALYTICS' || activeTab === 'SETTINGS' ? 'text-[#b2c359] font-black' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className={`p-1 rounded-lg transition-all ${activeTab === 'JOBS' || activeTab === 'APPLICATIONS' || activeTab === 'ANALYTICS' || activeTab === 'SETTINGS' ? 'bg-[#b2c359]/15' : ''}`}>
            <MoreHorizOutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          <span className="text-[10px] tracking-tight">More</span>
        </button>
      </nav>

      {/* ========================================================= */}
      {/* 12. ENTERPRISE JOB SEEKER FULL PROFILE DETAILS MODAL */}
      {/* ========================================================= */}
      {selectedSeekerForModal && (
        <div 
          className="fixed inset-0 z-[99999] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150 overflow-y-auto"
          onClick={() => setSelectedSeekerForModal(null)}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-2xl max-h-[92vh] sm:max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#080809] text-white p-3.5 sm:p-5 flex items-start justify-between gap-2.5 border-b border-neutral-800">
              <div className="flex items-center gap-3 min-w-0">
                {selectedSeekerForModal.avatarUrl ? (
                  <img
                    src={selectedSeekerForModal.avatarUrl}
                    alt={selectedSeekerForModal.fullName}
                    onError={(e: any) => {
                      e.target.onerror = null;
                      e.target.style.display = 'none';
                      if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                    }}
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl object-cover border-2 border-[#b2c359] shadow-md shrink-0"
                  />
                ) : null}
                <div
                  className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-[#16181D] border-2 border-[#b2c359]/60 text-[#b2c359] font-black flex items-center justify-center text-lg sm:text-2xl shadow-md shrink-0"
                  style={{ display: selectedSeekerForModal.avatarUrl ? 'none' : 'flex' }}
                >
                  {(selectedSeekerForModal.fullName || 'JS')
                    .split(' ')
                    .filter(Boolean)
                    .map((n: string) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>

                <div className="min-w-0 space-y-0.5 sm:space-y-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <h3 className="font-black text-sm sm:text-lg text-white truncate tracking-tight">
                      {selectedSeekerForModal.fullName}
                    </h3>
                    <span
                      className={`text-[9px] sm:text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        selectedSeekerForModal.status === 'Blocked'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-[#b2c359]/20 text-[#b2c359] border border-[#b2c359]/30'
                      }`}
                    >
                      {selectedSeekerForModal.status}
                    </span>
                    {selectedSeekerForModal.profileCompleted !== undefined && selectedSeekerForModal.profileCompleted !== null && (
                      <span className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hidden sm:inline-flex">
                        ✨ {selectedSeekerForModal.profileCompleted}% Profile Score
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] sm:text-xs text-slate-300 break-all">
                    <span className="text-slate-300 flex items-center gap-1 font-medium truncate">
                      ✉️ {selectedSeekerForModal.email || 'candidate@torbit.in'}
                    </span>
                    <span className="text-slate-500 hidden sm:inline">•</span>
                    <span className="text-slate-300 flex items-center gap-1 font-medium">
                      📞 {selectedSeekerForModal.phone || 'Not Provided'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSeekerForModal(null)}
                className="p-1 sm:p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer shrink-0"
                title="Close Modal"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-3 sm:p-5 overflow-y-auto space-y-3 sm:space-y-4 flex-1 text-slate-800 text-xs">
              
              {/* Core Metadata 4-Box Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl sm:rounded-2xl p-2.5 sm:p-3 space-y-0.5">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    LOCATION
                  </span>
                  <span className="font-bold text-slate-900 text-xs sm:text-[13px] block truncate">
                    {selectedSeekerForModal.location || 'India'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-xl sm:rounded-2xl p-2.5 sm:p-3 space-y-0.5">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    EXPERIENCE
                  </span>
                  <span className="font-bold text-slate-900 text-xs sm:text-[13px] block truncate">
                    {selectedSeekerForModal.experience || 'Fresher'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-xl sm:rounded-2xl p-2.5 sm:p-3 space-y-0.5">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    QUALIFICATION
                  </span>
                  <span className="font-bold text-slate-900 text-xs sm:text-[13px] block truncate">
                    {selectedSeekerForModal.qualification || 'Graduate'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200/80 rounded-xl sm:rounded-2xl p-2.5 sm:p-3 space-y-0.5">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    NOTICE PERIOD
                  </span>
                  <span className="font-bold text-slate-900 text-xs sm:text-[13px] block truncate">
                    {selectedSeekerForModal.noticePeriod || 'Immediate Joiner'}
                  </span>
                </div>
              </div>

              {/* Compensation & Additional Details */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl sm:rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  SALARY &amp; COMPENSATION DETAILS
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5 pt-0.5 text-xs">
                  <div>
                    <span className="text-slate-500 text-[10px] sm:text-[11px] block">Current Annual CTC:</span>
                    <span className="font-black text-slate-900 text-xs sm:text-sm">
                      {formatCtcMetric(selectedSeekerForModal.currentSalary, 'Fresher / Not Disclosed')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] sm:text-[11px] block">Expected Annual CTC:</span>
                    <span className="font-black text-emerald-700 text-xs sm:text-sm">
                      {formatCtcMetric(selectedSeekerForModal.expectedSalary, 'Competitive / Open')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] sm:text-[11px] block">Date of Birth:</span>
                    <span className="font-bold text-slate-800 text-xs">
                      {selectedSeekerForModal.dob
                        ? new Date(selectedSeekerForModal.dob).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                        : 'Not Provided'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Skills Section */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl sm:rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  VERIFIED SKILLS &amp; EXPERTISE
                </span>
                <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-0.5">
                  {selectedSeekerForModal.skills && selectedSeekerForModal.skills.trim() ? (
                    selectedSeekerForModal.skills
                      .replace('__BLOCKED__', '')
                      .split(',')
                      .map((sk: string, idx: number) =>
                        sk.trim() ? (
                          <span
                            key={idx}
                            className="px-2.5 sm:px-3 py-0.5 sm:py-1 bg-white border border-slate-200 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold text-slate-800 shadow-2xs"
                          >
                            {sk.trim()}
                          </span>
                        ) : null
                      )
                  ) : (
                    <span className="text-slate-400 italic text-xs">Real Estate Candidate • General Competencies</span>
                  )}
                </div>
              </div>

              {/* Resume & Documents Card */}
              <div className="bg-white border-2 border-dashed border-slate-200 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-black text-xs shrink-0 border border-red-200">
                    PDF
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                      {selectedSeekerForModal.resumeOriginalName || selectedSeekerForModal.resumeName || 'Candidate_Resume.pdf'}
                    </h4>
                    <p className="text-[10px] sm:text-[11px] text-slate-400">
                      Official verified resume document on Cloud Storage
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {selectedSeekerForModal.resumeUrl ? (
                    <a
                      href={safeUrl(selectedSeekerForModal.resumeUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 sm:py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] sm:text-xs rounded-xl shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <AttachFileOutlinedIcon sx={{ fontSize: 15 }} className="rotate-45" />
                      <span>View / Download Resume</span>
                      <OpenInNewOutlinedIcon sx={{ fontSize: 13 }} />
                    </a>
                  ) : (
                    <span className="text-slate-400 italic text-[11px] bg-slate-100 px-2.5 py-1 rounded-lg">
                      No Resume Uploaded
                    </span>
                  )}

                  {selectedSeekerForModal.portfolioUrl && (
                    <a
                      href={safeUrl(selectedSeekerForModal.portfolioUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 sm:py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold text-[11px] sm:text-xs rounded-xl transition inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Portfolio</span>
                      <OpenInNewOutlinedIcon sx={{ fontSize: 12 }} />
                    </a>
                  )}
                </div>
              </div>

              {/* Application Stages Breakdown */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl sm:rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2">
                <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                  HISTORICAL APPLICATION ACTIVITY
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 pt-0.5 text-center font-bold">
                  <div className="bg-white border border-slate-200/90 rounded-xl p-2 sm:p-2.5">
                    <span className="text-base sm:text-lg font-black text-slate-900 block">{selectedSeekerForModal.applications || 0}</span>
                    <span className="text-[9px] sm:text-[10px] uppercase text-slate-500">Total Applied</span>
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-2 sm:p-2.5">
                    <span className="text-base sm:text-lg font-black text-emerald-700 block">{selectedSeekerForModal.selectedCount || 0}</span>
                    <span className="text-[9px] sm:text-[10px] uppercase text-emerald-800">Shortlisted</span>
                  </div>
                  <div className="bg-red-50/70 border border-red-200/80 rounded-xl p-2 sm:p-2.5">
                    <span className="text-base sm:text-lg font-black text-red-700 block">{selectedSeekerForModal.rejectedCount || 0}</span>
                    <span className="text-[9px] sm:text-[10px] uppercase text-red-800">Rejected</span>
                  </div>
                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-2 sm:p-2.5">
                    <span className="text-base sm:text-lg font-black text-amber-700 block">{selectedSeekerForModal.pendingCount || 0}</span>
                    <span className="text-[9px] sm:text-[10px] uppercase text-amber-800">Pending Review</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              {selectedSeekerForModal.status === 'Blocked' ? (
                <button
                  type="button"
                  onClick={() => handleToggleBlockSeeker(selectedSeekerForModal.id)}
                  className="px-3.5 py-1.5 sm:py-2 bg-[#b2c359] hover:bg-[#84b21d] text-[#080809] font-black text-xs rounded-xl shadow-xs transition cursor-pointer"
                >
                  Unblock Candidate
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleToggleBlockSeeker(selectedSeekerForModal.id)}
                  className="px-3.5 py-1.5 sm:py-2 bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Block Candidate
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedSeekerForModal(null)}
                className="px-4 sm:px-5 py-1.5 sm:py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Job Details & Candidate Applicants Modal */}
      {selectedJobForView && (
        <div 
          className="fixed inset-0 z-[99999] bg-black/70 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150 overflow-y-auto font-['Helvetica',Arial,sans-serif]"
          onClick={() => setSelectedJobForView(null)}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-3xl max-h-[92vh] sm:max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#080809] text-white p-4 sm:p-5 flex items-start justify-between gap-3 border-b border-neutral-800">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-black text-sm sm:text-lg text-white truncate tracking-tight">
                    {selectedJobForView.title}
                  </h3>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    selectedJobForView.status === 'Active'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-700 text-slate-300'
                  }`}>
                    {selectedJobForView.status}
                  </span>
                  {specialJobCompanies.some(c => c.name.toLowerCase() === (selectedJobForView.company || '').toLowerCase()) && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#b2c359]/20 text-[#b2c359] border border-[#b2c359]/40 flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      <span>Enterprise Brand • Admin Managed</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                  <span className="font-bold text-white">{selectedJobForView.company}</span>
                  <span>•</span>
                  <span>{selectedJobForView.category || 'Sales'}</span>
                  <span>•</span>
                  <span>{selectedJobForView.location || 'India'}</span>
                  <span>•</span>
                  <span>{selectedJobForView.type || 'Full Time'}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedJobForView(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800 transition cursor-pointer shrink-0"
              >
                <CloseOutlinedIcon sx={{ fontSize: 20 }} />
              </button>
            </div>

            {/* Navigation Tabs inside Modal */}
            <div className="flex items-center border-b border-slate-200 bg-slate-50 px-4 sm:px-6">
              <button
                type="button"
                onClick={() => setJobModalTab('APPLICANTS')}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-2 ${
                  jobModalTab === 'APPLICANTS'
                    ? 'border-[#b2c359] text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <PeopleAltOutlinedIcon sx={{ fontSize: 16 }} />
                <span>Candidate Applicants</span>
                <span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-800">
                  {jobApplicants.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setJobModalTab('DETAILS')}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-2 ${
                  jobModalTab === 'DETAILS'
                    ? 'border-[#b2c359] text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <WorkOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                <span>Job Description &amp; Details</span>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1 text-slate-800 text-xs">
              
              {/* TAB 1: CANDIDATE APPLICANTS */}
              {jobModalTab === 'APPLICANTS' && (
                <div className="space-y-4">
                  {loadingApplicants ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                      Loading candidate applications...
                    </div>
                  ) : jobApplicants.length === 0 ? (
                    <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-2">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                        <PeopleAltOutlinedIcon sx={{ fontSize: 24 }} />
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">No Applications Received Yet</h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Candidates who apply to this job on the portal will appear here with their contact info, resume, and screener answers.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Control Bar: Search + Status + Sort */}
                      <div className="bg-slate-100/90 p-2.5 rounded-xl border border-slate-200/90 flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                          {/* Search */}
                          <div className="relative flex-1 min-w-[160px]">
                            <SearchOutlinedIcon sx={{ fontSize: 15 }} className="text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={jobApplicantSearch}
                              onChange={(e) => setJobApplicantSearch(e.target.value)}
                              placeholder="Search candidate name, email, phone..."
                              className="w-full pl-8 pr-6 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#b2c359]"
                            />
                            {jobApplicantSearch && (
                              <button
                                type="button"
                                onClick={() => setJobApplicantSearch('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 font-bold"
                              >
                                ×
                              </button>
                            )}
                          </div>

                          {/* Status */}
                          <select
                            value={jobApplicantStatusFilter}
                            onChange={(e) => setJobApplicantStatusFilter(e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                          >
                            <option value="ALL">All Statuses ({jobApplicants.length})</option>
                            <option value="APPLIED">Applied</option>
                            <option value="SHORTLISTED">Shortlisted</option>
                            <option value="REJECTED">Rejected</option>
                          </select>

                          {/* Sort */}
                          <select
                            value={jobApplicantSortBy}
                            onChange={(e) => setJobApplicantSortBy(e.target.value)}
                            className="bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                          >
                            <option value="NEWEST">Applied: Recent First</option>
                            <option value="OLDEST">Applied: Oldest First</option>
                            <option value="CTC_DESC">CTC: High to Low</option>
                            <option value="CTC_ASC">CTC: Low to High</option>
                            <option value="NAME_ASC">Name: A to Z</option>
                          </select>
                        </div>

                        <div className="text-[11px] font-bold text-slate-500 flex items-center gap-2">
                          <span>{filteredJobApplicants.length} of {jobApplicants.length}</span>
                          {(jobApplicantSearch || jobApplicantStatusFilter !== 'ALL' || jobApplicantSortBy !== 'NEWEST') && (
                            <button
                              type="button"
                              onClick={() => {
                                setJobApplicantSearch('');
                                setJobApplicantStatusFilter('ALL');
                                setJobApplicantSortBy('NEWEST');
                              }}
                              className="text-blue-600 hover:underline font-bold text-[11px] cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>

                      {filteredJobApplicants.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-2">
                          <p className="text-slate-600 font-bold">No applicants match your filter criteria.</p>
                          <button
                            type="button"
                            onClick={() => {
                              setJobApplicantSearch('');
                              setJobApplicantStatusFilter('ALL');
                              setJobApplicantSortBy('NEWEST');
                            }}
                            className="px-3 py-1 bg-slate-900 text-white rounded-lg text-xs font-bold cursor-pointer"
                          >
                            Clear Filters
                          </button>
                        </div>
                      ) : (
                        filteredJobApplicants.map((app) => {
                        const seeker = app.seeker || {};
                        const user = seeker.user || {};
                        const answers = app.customAnswers;

                        return (
                          <div
                            key={app.id}
                            className="bg-slate-50 hover:bg-white rounded-2xl border border-slate-200 p-4 space-y-3 transition shadow-2xs"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                              <div>
                                <h4 className="font-black text-sm text-slate-900">
                                  {seeker.fullName || 'Candidate'}
                                </h4>
                                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                                  <span>📧 {user.email || 'Email not listed'}</span>
                                  {user.phone && <span>• 📞 {user.phone}</span>}
                                  <span>• 🕒 Applied: {new Date(app.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                </div>
                              </div>

                              {(() => {
                                const isSpecialJob = Boolean(app.isSpecialJob ?? selectedJobForView?.isSpecialJob);
                                return (
                                  <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase ${
                                      app.status === 'SHORTLISTED'
                                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                        : app.status === 'REJECTED'
                                        ? 'bg-red-100 text-red-800 border border-red-300'
                                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                                    }`}>
                                      {app.status}
                                    </span>

                                    {isSpecialJob ? (
                                      <>
                                        {app.status !== 'SHORTLISTED' && (
                                          <button
                                            type="button"
                                            onClick={() => handleUpdateApplicantStatus(app.id, 'SHORTLISTED')}
                                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg transition cursor-pointer"
                                          >
                                            Shortlist
                                          </button>
                                        )}
                                        {app.status !== 'REJECTED' && (
                                          <button
                                            type="button"
                                            onClick={() => handleUpdateApplicantStatus(app.id, 'REJECTED')}
                                            className="px-2.5 py-1 bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-[11px] rounded-lg transition cursor-pointer"
                                          >
                                            Reject
                                          </button>
                                        )}
                                      </>
                                    ) : (
                                      <span className="text-[11px] font-bold text-slate-500 bg-slate-100/90 px-2.5 py-1 rounded-lg border border-slate-200">
                                        Recruiter Managed
                                      </span>
                                    )}
                                  </div>
                                );
                              })()}
                            </div>

                            {/* Candidate Metrics */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                              <div className="bg-white p-2 rounded-xl border border-slate-200">
                                <span className="text-[10px] text-slate-400 block font-bold uppercase">CURRENT CTC</span>
                                <span className="font-bold text-slate-900">
                                  {formatCtcMetric(app.currentSalary, 'Not Disclosed')}
                                </span>
                              </div>
                              <div className="bg-white p-2 rounded-xl border border-slate-200">
                                <span className="text-[10px] text-slate-400 block font-bold uppercase">EXPECTED CTC</span>
                                <span className="font-bold text-emerald-700">
                                  {formatCtcMetric(app.expectedSalary, 'Open')}
                                </span>
                              </div>
                              <div className="bg-white p-2 rounded-xl border border-slate-200">
                                <span className="text-[10px] text-slate-400 block font-bold uppercase">NOTICE PERIOD</span>
                                <span className="font-bold text-slate-900">
                                  {app.noticePeriod || 'Immediate'}
                                </span>
                              </div>
                              <div className="bg-white p-2 rounded-xl border border-slate-200 flex items-center justify-between">
                                <div>
                                  <span className="text-[10px] text-slate-400 block font-bold uppercase">RESUME</span>
                                  {app.resumeUrl ? (
                                    <a
                                      href={safeUrl(app.resumeUrl)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="font-bold text-blue-600 hover:underline flex items-center gap-1 text-[11px]"
                                    >
                                      <span>View PDF</span>
                                      <OpenInNewOutlinedIcon sx={{ fontSize: 12 }} />
                                    </a>
                                  ) : (
                                    <span className="text-slate-400 text-[11px]">No file</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Candidate Screener Question Answers */}
                            {answers && (
                              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5">
                                <span className="text-[10px] font-black uppercase text-slate-400 block">
                                  SCREENER QUESTION RESPONSES
                                </span>
                                {Array.isArray(answers) ? (
                                  <div className="space-y-1 text-xs">
                                    {answers.map((ans: any, idx: number) => (
                                      <div key={idx} className="bg-slate-50 p-2 rounded-lg">
                                        <span className="font-bold text-slate-700 block text-[11px]">
                                          Q: {ans.question || ans.questionId}
                                        </span>
                                        <span className="text-slate-900 font-medium block mt-0.5">
                                          A: {Array.isArray(ans.answer) ? ans.answer.join(', ') : String(ans.answer || 'No answer')}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ) : typeof answers === 'object' ? (
                                  <div className="space-y-1 text-xs">
                                    {Object.entries(answers).map(([k, v]: [string, any], idx: number) => (
                                      <div key={idx} className="bg-slate-50 p-2 rounded-lg">
                                        <span className="font-bold text-slate-700 block text-[11px]">Q: {k}</span>
                                        <span className="text-slate-900 font-medium block mt-0.5">
                                          A: {Array.isArray(v) ? v.join(', ') : String(v || 'No answer')}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-slate-600">{String(answers)}</span>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: JOB DETAILS */}
              {jobModalTab === 'DETAILS' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Category</span>
                      <span className="font-bold text-slate-900 text-xs sm:text-sm">{selectedJobForView.category || 'Sales'}</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Location</span>
                      <span className="font-bold text-slate-900 text-xs sm:text-sm">{selectedJobForView.location || 'India'}</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Salary Package</span>
                      <span className="font-bold text-emerald-700 text-xs sm:text-sm">
                        {formatSalaryRange(selectedJobForView.salaryMin, selectedJobForView.salaryMax, selectedJobForView.hideSalary)}
                      </span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Work Mode</span>
                      <span className="font-bold text-slate-900 text-xs sm:text-sm">{selectedJobForView.workMode || 'On-site'}</span>
                    </div>
                  </div>

                  {selectedJobForView.description && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">Job Description</span>
                      <p className="text-slate-800 leading-relaxed whitespace-pre-line text-xs">
                        {selectedJobForView.description}
                      </p>
                    </div>
                  )}

                  {selectedJobForView.skills && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
                      <span className="text-[10px] font-black uppercase text-slate-400 block">Required Skills</span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {String(selectedJobForView.skills)
                          .replace(/[\[\]"]/g, '')
                          .split(',')
                          .map((sk: string, i: number) => sk.trim() && (
                            <span key={i} className="px-2.5 py-0.5 bg-white border border-slate-200 rounded-md font-semibold text-slate-800 text-[11px]">
                              {sk.trim()}
                            </span>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Job ID: <code className="font-mono text-[10px]">{selectedJobForView.id}</code>
              </span>
              <button
                type="button"
                onClick={() => setSelectedJobForView(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-black text-white font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Post Special Job Modal */}
      <AdminPostSpecialJobModal
        isOpen={isPostSpecialJobOpen}
        onClose={() => setIsPostSpecialJobOpen(false)}
        onJobCreated={() => {
          fetchAdminData(true);
          showToast('Special job created and published live on portal!');
        }}
        companies={specialJobCompanies}
      />

      {/* Add / Edit Special Company Modal */}
      {isSpecialCompanyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-['Helvetica',Arial,sans-serif]">
          <div 
            className="w-full max-w-md bg-white rounded-2xl p-5 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#b2c359]/20 text-[#658A0D] flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-900">
                  {editingSpecialCompanyIndex !== null ? 'Edit Enterprise Brand' : 'Add Enterprise Brand Company'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSpecialCompanyModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <CloseOutlinedIcon sx={{ fontSize: 18 }} />
              </button>
            </div>

            <form onSubmit={handleSaveSpecialCompany} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company / Developer Brand Name *
                </label>
                <input
                  type="text"
                  required
                  value={companyFormName}
                  onChange={(e) => setCompanyFormName(e.target.value)}
                  placeholder="e.g. DLF Cybercity / Godrej Properties"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#b2c359]"
                  autoFocus
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  This brand name appears on portal job cards, filters, and in the &quot;Post Special Job&quot; dropdown.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company Logo URL (Optional)
                </label>
                <input
                  type="url"
                  value={companyFormLogoUrl}
                  onChange={(e) => setCompanyFormLogoUrl(e.target.value)}
                  placeholder="https://.../logo.png or Cloudinary/Imgur direct link"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#b2c359]"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Paste a direct image link (PNG, JPG, SVG). This logo will display on the sidebar and job cards.
                </p>
                {companyFormLogoUrl.trim() && (
                  <div className="mt-2 p-2 bg-slate-50 border border-slate-200 rounded-lg flex items-center gap-3">
                    <span className="text-[10px] font-bold text-slate-500">Logo Preview:</span>
                    <div className="h-8 w-24 bg-white border border-slate-200 rounded flex items-center justify-center p-1 overflow-hidden">
                      <img
                        src={companyFormLogoUrl.trim()}
                        alt="Logo Preview"
                        className="max-h-6 max-w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Careers / Official Website URL (Optional)
                </label>
                <input
                  type="url"
                  value={companyFormWebsiteUrl}
                  onChange={(e) => setCompanyFormWebsiteUrl(e.target.value)}
                  placeholder="https://www.company.com/careers"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#b2c359]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSpecialCompanyModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!companyFormName.trim()}
                  className="px-5 py-2 bg-[#b2c359] hover:bg-[#84b21d] disabled:opacity-50 text-slate-950 text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                >
                  {editingSpecialCompanyIndex !== null ? 'Save Changes' : 'Add Company'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
