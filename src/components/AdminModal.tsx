import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ClanProject, GroupAdmin, isSafeHttpUrl, SiteContent, TeamMember } from '../data/clanData';

interface RegistrationRecord {
  id: string;
  username: string;
  fullName: string;
  email: string;
  whatsapp: string;
  role: string;
  status: 'pending' | 'approved' | 'waitlisted';
  createdAt: string;
}

type AdminTab = 'registrations' | 'leaders' | 'admins' | 'projects';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  siteContent: SiteContent;
  onContentSaved: (next: SiteContent) => void;
  onDataChanged: () => void;
}

export function AdminModal({
  open,
  onClose,
  siteContent,
  onContentSaved,
  onDataChanged,
}: AdminModalProps) {
  const [adminStatus, setAdminStatus] = useState<'loading' | 'unclaimed' | 'configured'>('loading');
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('registrations');

  const [records, setRecords] = useState<RegistrationRecord[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [exportBusy, setExportBusy] = useState(false);

  // Editable copies of site content
  const [draftLeaders, setDraftLeaders] = useState<TeamMember[]>(siteContent.leaders);
  const [draftAdmins, setDraftAdmins] = useState<GroupAdmin[]>(siteContent.groupAdmins);
  const [draftProjects, setDraftProjects] = useState<ClanProject[]>(siteContent.projects);
  const [savingContent, setSavingContent] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setDraftLeaders(siteContent.leaders);
      setDraftAdmins(siteContent.groupAdmins);
      setDraftProjects(siteContent.projects);
      setSaveMessage(null);
      setSaveError(null);
    }
  }, [open, siteContent]);

  const fetchStatus = useCallback(async () => {
    setAdminStatus('loading');
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/status');
      const data = await res.json();
      setAdminStatus(data.configured ? 'configured' : 'unclaimed');
    } catch {
      setAdminStatus('configured');
      setAuthError('Could not verify admin portal status.');
    }
  }, []);

  const fetchRegistrations = useCallback(async (activeToken: string) => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await fetch('/api/registrations', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Your session expired. Sign in again to continue.');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to load registrations.');
      }
      const data = await res.json();
      setRecords(Array.isArray(data.registrations) ? data.registrations : []);
    } catch {
      setListError('Unable to load registration records from server.');
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && !token) {
      fetchStatus();
    }
  }, [open, token, fetchStatus]);

  useEffect(() => {
    if (open && token) {
      fetchRegistrations(token);
    }
  }, [open, token, fetchRegistrations]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Could not complete admin setup.');
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      setToken(data.token);
      setAdminStatus('configured');
    } catch {
      setAuthError('Network error during setup. Please retry.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcode.trim()) {
      setAuthError('Enter your admin passcode.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setPasscode('');
      setToken(data.token);
    } catch {
      setAuthError('Network error during sign-in. Please retry.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    nextStatus: 'pending' | 'approved' | 'waitlisted'
  ) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/registrations/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) return;
      setRecords((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
      onDataChanged();
    } catch {
      setListError('Could not update application status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/registrations/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      setRecords((prev) => prev.filter((item) => item.id !== id));
      setPendingDeleteId(null);
      onDataChanged();
    } catch {
      setListError('Could not delete registration record.');
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    setExportBusy(true);
    try {
      const res = await fetch('/api/registrations/export', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setListError('Failed to export CSV.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'demon-clan-titans-registrations.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setListError('Failed to export CSV.');
    } finally {
      setExportBusy(false);
    }
  };

  const handleSaveSiteContent = async () => {
    if (!token) return;
    setSavingContent(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      const res = await fetch('/api/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          leaders: draftLeaders,
          groupAdmins: draftAdmins,
          projects: draftProjects,
        }),
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveError(data.error || 'Could not save changes.');
        return;
      }
      if (data.content) {
        onContentSaved(data.content);
        setDraftLeaders(data.content.leaders);
        setDraftAdmins(data.content.groupAdmins);
        setDraftProjects(data.content.projects);
      }
      setSaveMessage('All changes saved and live on the website.');
    } catch {
      setSaveError('Network error while saving. Please retry.');
    } finally {
      setSavingContent(false);
    }
  };

  const handleSignOut = () => {
    setToken(null);
    setRecords([]);
    setPasscode('');
    setConfirmPasscode('');
    setSearch('');
    setPendingDeleteId(null);
    setSaveMessage(null);
    setSaveError(null);
  };

  const updateLeaderField = (idx: number, field: keyof TeamMember, value: string) => {
    setSaveMessage(null);
    setDraftLeaders((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const updateAdminField = (idx: number, field: keyof GroupAdmin, value: string) => {
    setSaveMessage(null);
    setDraftAdmins((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const addGroupAdmin = () => {
    const nextNum = String(draftAdmins.length + 1).padStart(2, '0');
    setDraftAdmins((prev) => [
      ...prev,
      {
        id: `admin-${Date.now()}`,
        name: `Group Admin ${nextNum}`,
        role: 'Group Admin',
        whatsapp: '',
      },
    ]);
  };

  const removeGroupAdmin = (idx: number) => {
    setDraftAdmins((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateProjectField = (idx: number, field: keyof ClanProject, value: string) => {
    setSaveMessage(null);
    setDraftProjects((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const addProject = () => {
    const nextNum = String(draftProjects.length + 1).padStart(2, '0');
    setDraftProjects((prev) => [
      ...prev,
      {
        id: `project-${Date.now()}`,
        name: `New Project ${nextNum}`,
        category: 'Clan Project',
        owner: '',
        description: '',
        logo: '',
        link: '',
      },
    ]);
  };

  const removeProject = (idx: number) => {
    setDraftProjects((prev) => prev.filter((_, i) => i !== idx));
  };

  const filtered = records.filter((rec) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      rec.id.toLowerCase().includes(q) ||
      rec.username.toLowerCase().includes(q) ||
      rec.fullName.toLowerCase().includes(q) ||
      rec.email.toLowerCase().includes(q) ||
      rec.whatsapp.toLowerCase().includes(q) ||
      rec.role.toLowerCase().includes(q)
    );
  });

  const inputClass =
    'min-h-[40px] w-full rounded-lg border border-[#A6FF8F]/22 bg-[#050505] px-3 py-2 text-xs text-[#F4F7F4] placeholder-[#6B766B] focus:border-[#A6FF8F] focus:outline-none';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Portal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/85 p-3 sm:p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#A6FF8F]/30 bg-[#101410] shadow-[0_0_60px_-16px_rgba(166,255,143,0.3)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#A6FF8F]/16 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#A6FF8F]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-[0.04em] text-[#F4F7F4]">
              Admin Portal
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#A6FF8F]/20 px-3 py-1.5 text-xs font-medium text-[#D0DBD0] transition-colors hover:border-[#A6FF8F] hover:text-[#A6FF8F]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Out
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin portal"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#A6FF8F]/20 text-[#D0DBD0] transition-colors hover:border-[#A6FF8F] hover:text-[#F4F7F4]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs when authenticated */}
        {token && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#A6FF8F]/14 bg-[#0B0E0B] px-5 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'registrations', label: `Registrations (${records.length})` },
                  { id: 'leaders', label: `Leaders (${draftLeaders.length})` },
                  { id: 'admins', label: `Group Admins (${draftAdmins.length})` },
                  { id: 'projects', label: `Projects (${draftProjects.length})` },
                ] as { id: AdminTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSaveMessage(null);
                    setSaveError(null);
                  }}
                  className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#A6FF8F] text-[#050505] font-semibold'
                      : 'text-[#B6C0B6] hover:bg-[#101410] hover:text-[#F4F7F4]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab !== 'registrations' && (
              <button
                type="button"
                onClick={handleSaveSiteContent}
                disabled={savingContent}
                className="dct-btn-neon inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-4 text-xs font-bold disabled:opacity-60"
              >
                {savingContent ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Save Changes
              </button>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {!token ? (
            <div className="mx-auto max-w-md py-6">
              {adminStatus === 'loading' ? (
                <div className="flex flex-col items-center py-10 text-sm text-[#A6B0A6]">
                  <Loader2 className="h-6 w-6 animate-spin text-[#A6FF8F]" />
                  <p className="mt-3">Checking portal status...</p>
                </div>
              ) : adminStatus === 'unclaimed' ? (
                <form onSubmit={handleSetup} className="space-y-4">
                  <h3 className="font-display text-2xl font-bold text-[#F4F7F4]">
                    Set Up Admin Passcode
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A6B0A6]">
                    Create a passcode to lock this portal, review registrations, paste
                    Catbox photo/logo URLs, and update all 12 group admins and 12
                    projects. You can also set{' '}
                    <span className="font-mono text-xs text-[#F4F7F4]">ADMIN_PASSCODE</span>{' '}
                    on Render.
                  </p>

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#E8C96B]/45 bg-[#E8C96B]/10 px-3.5 py-2.5 text-xs text-[#F5E6B3]"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E8C96B]" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-new-pass"
                      className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                    >
                      New Passcode (min 8 characters)
                    </label>
                    <input
                      id="admin-new-pass"
                      type="password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[#A6FF8F]/25 bg-[#050505] px-4 text-sm text-[#F4F7F4] focus:border-[#A6FF8F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-confirm-pass"
                      className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                    >
                      Confirm Passcode
                    </label>
                    <input
                      id="admin-confirm-pass"
                      type="password"
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[#A6FF8F]/25 bg-[#050505] px-4 text-sm text-[#F4F7F4] focus:border-[#A6FF8F] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="dct-btn-neon flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-bold disabled:opacity-60"
                  >
                    {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Create Passcode &amp; Open Dashboard
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <h3 className="font-display text-2xl font-bold text-[#F4F7F4]">
                    Admin Sign In
                  </h3>
                  <p className="text-sm leading-relaxed text-[#A6B0A6]">
                    Enter your clan admin passcode to manage registrations, leader Catbox
                    photos, 12 group admin WhatsApp numbers, and 12 project links.
                  </p>

                  {authError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#E8C96B]/45 bg-[#E8C96B]/10 px-3.5 py-2.5 text-xs text-[#F5E6B3]"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E8C96B]" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="admin-passcode"
                      className="mb-1.5 block text-sm font-medium text-[#E4ECE4]"
                    >
                      Passcode
                    </label>
                    <input
                      id="admin-passcode"
                      type="password"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[#A6FF8F]/25 bg-[#050505] px-4 text-sm text-[#F4F7F4] focus:border-[#A6FF8F] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="dct-btn-neon flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-bold disabled:opacity-60"
                  >
                    {authBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    Sign In
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Save feedback banners for editor tabs */}
              {activeTab !== 'registrations' && saveMessage && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-lg border border-[#A6FF8F]/45 bg-[#A6FF8F]/10 px-4 py-2.5 text-xs text-[#D6FFCB]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#A6FF8F]" />
                  <span>{saveMessage}</span>
                </div>
              )}

              {activeTab !== 'registrations' && saveError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-[#E8C96B]/45 bg-[#E8C96B]/10 px-4 py-2.5 text-xs text-[#F5E6B3]"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 text-[#E8C96B]" />
                  <span>{saveError}</span>
                </div>
              )}

              {/* TAB 1: REGISTRATIONS */}
              {activeTab === 'registrations' && (
                <>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative max-w-md flex-1">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E897E]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search username, name, email, or WhatsApp..."
                        className="min-h-[42px] w-full rounded-lg border border-[#A6FF8F]/22 bg-[#050505] pl-10 pr-4 text-sm text-[#F4F7F4] placeholder-[#6B766B] focus:border-[#A6FF8F] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fetchRegistrations(token)}
                        disabled={listLoading}
                        className="dct-btn-outline inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${listLoading ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        Refresh
                      </button>
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        disabled={exportBusy || records.length === 0}
                        className="dct-btn-neon inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 text-xs font-bold disabled:opacity-50"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Export CSV
                      </button>
                    </div>
                  </div>

                  {listError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-lg border border-[#E8C96B]/45 bg-[#E8C96B]/10 px-4 py-2.5 text-xs text-[#F5E6B3]"
                    >
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#E8C96B]" />
                      <span>{listError}</span>
                    </div>
                  )}

                  {listLoading && records.length === 0 ? (
                    <div className="flex items-center justify-center py-14 text-sm text-[#A6B0A6]">
                      <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#A6FF8F]" />
                      Loading registrations...
                    </div>
                  ) : filtered.length === 0 ? (
                    <div className="rounded-xl border border-[#A6FF8F]/12 bg-[#050505] py-14 text-center text-sm text-[#A6B0A6]">
                      {records.length === 0
                        ? 'No player registrations submitted yet.'
                        : 'No registrations match your search.'}
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-[#A6FF8F]/14 bg-[#050505]">
                      <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="border-b border-[#A6FF8F]/14 text-xs text-[#A6B0A6]">
                          <tr>
                            <th className="px-4 py-3 font-medium">ID</th>
                            <th className="px-4 py-3 font-medium">Player</th>
                            <th className="px-4 py-3 font-medium">Contact</th>
                            <th className="px-4 py-3 font-medium">Role</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-4 py-3 text-right font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#A6FF8F]/10">
                          {filtered.map((rec) => (
                            <tr key={rec.id} className="hover:bg-[#101410]/70">
                              <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#A6FF8F]">
                                {rec.id}
                              </td>
                              <td className="px-4 py-3.5">
                                <p className="font-medium text-[#F4F7F4]">{rec.username}</p>
                                <p className="text-xs text-[#9FA99F]">{rec.fullName}</p>
                              </td>
                              <td className="px-4 py-3.5">
                                <p className="text-xs text-[#D5E0D5]">{rec.email}</p>
                                <p className="font-mono text-xs tabular-nums text-[#9FA99F]">
                                  {rec.whatsapp}
                                </p>
                              </td>
                              <td className="px-4 py-3.5 text-xs text-[#D5E0D5]">{rec.role}</td>
                              <td className="px-4 py-3.5">
                                <select
                                  aria-label={`Status for ${rec.username}`}
                                  value={rec.status}
                                  onChange={(e) =>
                                    handleStatusChange(
                                      rec.id,
                                      e.target.value as 'pending' | 'approved' | 'waitlisted'
                                    )
                                  }
                                  className={`min-h-[34px] rounded-md border bg-[#101410] px-2.5 text-xs font-medium focus:border-[#A6FF8F] focus:outline-none ${
                                    rec.status === 'approved'
                                      ? 'border-[#A6FF8F]/45 text-[#A6FF8F]'
                                      : rec.status === 'pending'
                                        ? 'border-[#E8C96B]/45 text-[#E8C96B]'
                                        : 'border-[#A6FF8F]/20 text-[#C6D0C6]'
                                  }`}
                                >
                                  <option value="pending">Pending</option>
                                  <option value="approved">Approved</option>
                                  <option value="waitlisted">Waitlisted</option>
                                </select>
                              </td>
                              <td className="px-4 py-3.5 text-right">
                                {pendingDeleteId === rec.id ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleDelete(rec.id)}
                                      className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-[#E8C96B]/60 bg-[#E8C96B]/15 px-2.5 text-xs font-medium text-[#F5E6B3]"
                                    >
                                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setPendingDeleteId(null)}
                                      className="inline-flex min-h-[32px] items-center rounded-md border border-[#A6FF8F]/20 px-2 text-xs text-[#A6B0A6]"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setPendingDeleteId(rec.id)}
                                    aria-label={`Delete ${rec.username}`}
                                    className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-[#A6FF8F]/18 text-[#A6B0A6] transition-colors hover:border-[#E8C96B]/60 hover:text-[#E8C96B]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}

              {/* TAB 2: LEADERS (CATBOX PHOTO URL SUPPORT) */}
              {activeTab === 'leaders' && (
                <div className="space-y-4">
                  <p className="text-xs text-[#A6B0A6]">
                    Paste direct <strong className="text-[#A6FF8F]">Catbox URLs</strong>{' '}
                    (example: <span className="font-mono text-[#D5E0D5]">https://files.catbox.moe/xxxxxx.jpg</span>)
                    into any leader photo URL box below, then click <strong className="text-[#F4F7F4]">Save Changes</strong>.
                  </p>
                  <div className="grid gap-4 md:grid-cols-2">
                    {draftLeaders.map((leader, idx) => {
                      const previewUrl =
                        leader.image &&
                        (isSafeHttpUrl(leader.image) || leader.image.startsWith('/src/assets/'))
                          ? leader.image
                          : '';
                      return (
                        <div
                          key={leader.id}
                          className="rounded-xl border border-[#A6FF8F]/18 bg-[#0A0E0A] p-4 space-y-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#A6FF8F]/25 bg-[#050505]">
                              {previewUrl ? (
                                <img
                                  src={previewUrl}
                                  alt={leader.name}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover object-top"
                                />
                              ) : (
                                <User className="h-5 w-5 text-[#A6FF8F]/60" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-mono text-xs text-[#A6FF8F]">
                                Leader {String(idx + 1).padStart(2, '0')}
                                {idx < 2 ? ' · Catbox URL Slot' : ''}
                              </p>
                              <p className="truncate text-sm font-semibold text-[#F4F7F4]">
                                {leader.name}
                              </p>
                            </div>
                          </div>

                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <input
                              type="text"
                              value={leader.name}
                              onChange={(e) => updateLeaderField(idx, 'name', e.target.value)}
                              placeholder="Leader Name"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={leader.callsign}
                              onChange={(e) => updateLeaderField(idx, 'callsign', e.target.value)}
                              placeholder="Callsign (e.g. DCT·APEX)"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={leader.role}
                              onChange={(e) => updateLeaderField(idx, 'role', e.target.value)}
                              placeholder="Role"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={leader.whatsapp || ''}
                              onChange={(e) => updateLeaderField(idx, 'whatsapp', e.target.value)}
                              placeholder="WhatsApp (+94 77 ...)"
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-[11px] font-medium text-[#A6B0A6]">
                              Photo URL (Catbox / HTTPS link)
                            </label>
                            <input
                              type="url"
                              value={leader.image}
                              onChange={(e) => updateLeaderField(idx, 'image', e.target.value)}
                              placeholder="https://files.catbox.moe/..."
                              className={`${inputClass} font-mono`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: 12 GROUP ADMINS */}
              {activeTab === 'admins' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#A6B0A6]">
                      Add or edit names, roles, and WhatsApp numbers for all group admins.
                    </p>
                    <button
                      type="button"
                      onClick={addGroupAdmin}
                      className="dct-btn-outline inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#A6FF8F]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Admin
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {draftAdmins.map((admin, idx) => (
                      <div
                        key={admin.id}
                        className="grid items-center gap-2.5 rounded-xl border border-[#A6FF8F]/16 bg-[#0A0E0A] p-3 sm:grid-cols-12"
                      >
                        <span className="font-mono text-xs tabular-nums text-[#A6FF8F] sm:col-span-1">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <input
                          type="text"
                          value={admin.name}
                          onChange={(e) => updateAdminField(idx, 'name', e.target.value)}
                          placeholder="Admin Name"
                          className={`${inputClass} sm:col-span-4`}
                        />
                        <input
                          type="text"
                          value={admin.role}
                          onChange={(e) => updateAdminField(idx, 'role', e.target.value)}
                          placeholder="Role"
                          className={`${inputClass} sm:col-span-3`}
                        />
                        <input
                          type="tel"
                          value={admin.whatsapp}
                          onChange={(e) => updateAdminField(idx, 'whatsapp', e.target.value)}
                          placeholder="+94 77 123 4567"
                          className={`${inputClass} font-mono sm:col-span-3`}
                        />
                        <div className="flex justify-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() => removeGroupAdmin(idx)}
                            aria-label={`Remove ${admin.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#A6FF8F]/16 text-[#9FA99F] hover:border-[#E8C96B]/60 hover:text-[#E8C96B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: 12 PROJECTS (LOGO URL + LINK) */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#A6B0A6]">
                      Add each project&apos;s name, <strong className="text-[#A6FF8F]">logo URL (Catbox supported)</strong>, owner name, and live link.
                    </p>
                    <button
                      type="button"
                      onClick={addProject}
                      className="dct-btn-outline inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#A6FF8F]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Project
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {draftProjects.map((project, idx) => {
                      const previewLogo =
                        project.logo &&
                        (isSafeHttpUrl(project.logo) || project.logo.startsWith('/src/assets/'))
                          ? project.logo
                          : '';
                      return (
                        <div
                          key={project.id}
                          className="space-y-2.5 rounded-xl border border-[#A6FF8F]/16 bg-[#0A0E0A] p-4"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#A6FF8F]/25 bg-[#050505]">
                                {previewLogo ? (
                                  <img
                                    src={previewLogo}
                                    alt={project.name}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <Layers className="h-4 w-4 text-[#A6FF8F]/70" />
                                )}
                              </div>
                              <div>
                                <p className="font-mono text-xs text-[#A6FF8F]">
                                  Project {String(idx + 1).padStart(2, '0')}
                                </p>
                                <p className="text-sm font-semibold text-[#F4F7F4]">
                                  {project.name}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeProject(idx)}
                              aria-label={`Remove ${project.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#A6FF8F]/16 text-[#9FA99F] hover:border-[#E8C96B]/60 hover:text-[#E8C96B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={project.name}
                              onChange={(e) => updateProjectField(idx, 'name', e.target.value)}
                              placeholder="Project Name"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={project.owner}
                              onChange={(e) => updateProjectField(idx, 'owner', e.target.value)}
                              placeholder="Owner / Admin Name"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={project.category}
                              onChange={(e) => updateProjectField(idx, 'category', e.target.value)}
                              placeholder="Category"
                              className={inputClass}
                            />
                            <input
                              type="url"
                              value={project.link}
                              onChange={(e) => updateProjectField(idx, 'link', e.target.value)}
                              placeholder="https://project-link.com"
                              className={`${inputClass} font-mono`}
                            />
                          </div>

                          <input
                            type="url"
                            value={project.logo}
                            onChange={(e) => updateProjectField(idx, 'logo', e.target.value)}
                            placeholder="Logo URL (https://files.catbox.moe/...)"
                            className={`${inputClass} font-mono`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
