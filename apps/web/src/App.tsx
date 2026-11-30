import { useEffect, useState, useCallback } from 'react';
import type {
  RoleDto,
  CompetencyDto,
  TargetLevelDto,
  AccessRole
} from '@competency/shared';
import QuestionBankTab from './components/QuestionBankTab';
import AssessmentHubTab from './components/AssessmentHubTab';
import SelfRatingTab from './components/SelfRatingTab';
import ManagerRatingTab from './components/ManagerRatingTab';
import WrittenMarkingTab from './components/WrittenMarkingTab';
import IndividualReportTab from './components/IndividualReportTab';
import TeamDashboardTab from './components/TeamDashboardTab';
import OrgDashboardTab from './components/OrgDashboardTab';
import UserManualTab from './components/UserManualTab';
import UserAdminTab from './components/UserAdminTab';
import LoginScreen from './components/LoginScreen';
import ForcePasswordChangeScreen from './components/ForcePasswordChangeScreen';
import SecuritySettingsTab from './components/SecuritySettingsTab';

interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  departmentFunction: string;
  accessRoles: AccessRole[];
  mustChangePassword?: boolean;
}

interface FrameworkResponse {
  nonPunitiveNotice: string;
  proficiencyLevels: { level: number; name: string; meaning: string }[];
  frameworkVersion: {
    id: string;
    versionNumber: number;
    status: string;
    scoringThresholds: { level1MinPct: number; level2MinPct: number; level3MinPct: number };
  } | null;
  roles: RoleDto[];
  competencies: CompetencyDto[];
  targets: TargetLevelDto[];
}

export default function App() {
  const [authChecked, setAuthChecked] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [framework, setFramework] = useState<FrameworkResponse | null>(null);
  const [activeTab, setActiveTab] = useState<
    | 'assess'
    | 'self'
    | 'report'
    | 'security'
    | 'manager'
    | 'team'
    | 'org'
    | 'marking'
    | 'scale'
    | 'core'
    | 'vertical'
    | 'questions'
    | 'admin'
    | 'users'
    | 'manual'
  >('assess');
  const [reportAssignmentId, setReportAssignmentId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [roleCategoryFilter, setRoleCategoryFilter] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // New Role form state
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleSlug, setNewRoleSlug] = useState('');
  const [newRoleCategory, setNewRoleCategory] = useState('Business Domains');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRoleCritical, setNewRoleCritical] = useState(false);
  const [aiModelInput, setAiModelInput] = useState('');
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  const apiFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);
    if (options.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const res = await fetch(url, { ...options, headers, credentials: 'include' });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `Request failed (${res.status})`);
    }
    return res.json();
  }, []);

  const loadData = useCallback(async () => {
    try {
      setErrorMsg('');
      const meRes = await fetch('/api/me', { credentials: 'include' });
      if (meRes.status === 401) {
        setCurrentUser(null);
        setAuthChecked(true);
        return;
      }
      const meData = await meRes.json();
      setCurrentUser(meData.user);
      if (meData.user?.mustChangePassword) {
        return;
      }
      const fwData = await apiFetch('/api/framework');
      setFramework(fwData);
      if (fwData.roles.length > 0 && !selectedRoleId) {
        setSelectedRoleId(fwData.roles[0].id);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load framework.');
    } finally {
      setAuthChecked(true);
    }
  }, [apiFetch, selectedRoleId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setCurrentUser(null);
    setActiveTab('assess');
  };

  const isAdmin = currentUser?.accessRoles.includes('admin') ?? false;
  const isManager = currentUser?.accessRoles.includes('manager') ?? false;
  const isLeadership = currentUser?.accessRoles.includes('leadership') ?? false;
  const canManageQuestions =
    (currentUser?.accessRoles.includes('sme_reviewer') || currentUser?.accessRoles.includes('admin')) ?? false;

  const handleTargetChange = async (
    roleId: string,
    competencyId: string,
    targetLevel: number,
    status: 'draft' | 'approved'
  ) => {
    try {
      setStatusMsg('');
      await apiFetch('/api/framework/targets', {
        method: 'PUT',
        body: JSON.stringify({ roleId, competencyId, targetLevel, status })
      });
      setStatusMsg('Target level updated.');
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update target level.');
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setStatusMsg('');
      setErrorMsg('');
      const created = await apiFetch('/api/framework/roles', {
        method: 'POST',
        body: JSON.stringify({
          name: newRoleName,
          slug: newRoleSlug,
          category: newRoleCategory,
          description: newRoleDesc,
          isCritical: newRoleCritical,
          isActive: true
        })
      });
      setNewRoleName('');
      setNewRoleSlug('');
      setNewRoleDesc('');
      setNewRoleCritical(false);
      setSelectedRoleId(created.id);
      setStatusMsg(`Role "${created.name}" created.`);
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create role.');
    }
  };

  const handleWeightUpdate = async (competencyId: string, weight: number) => {
    try {
      setStatusMsg('');
      await apiFetch(`/api/framework/competencies/${competencyId}`, {
        method: 'PATCH',
        body: JSON.stringify({ weight })
      });
      setStatusMsg('Competency weight updated.');
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update weight.');
    }
  };

  const coreCompetencies = framework?.competencies.filter((c) => c.tier === 'core') ?? [];
  const verticalCompetencies =
    framework?.competencies.filter((c) => c.tier === 'vertical' && c.roleId === selectedRoleId) ?? [];

  const getTarget = (roleId: string, competencyId: string) =>
    framework?.targets.find((t) => t.roleId === roleId && t.competencyId === competencyId);

  const navigateTo = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  if (!authChecked) {
    return <div className="container">Loading...</div>;
  }

  if (!currentUser) {
    return <LoginScreen onSuccess={loadData} />;
  }

  if (currentUser.mustChangePassword) {
    return (
      <ForcePasswordChangeScreen
        displayName={currentUser.displayName}
        email={currentUser.email}
        onSuccess={loadData}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="app-header">
        <div className="inline-controls">
          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={mobileMenuOpen}
            aria-controls="primary-sidebar"
            onClick={() => setMobileMenuOpen((o) => !o)}
          >
            {mobileMenuOpen ? 'Close Menu' : 'Menu'}
          </button>
          <img
            src="/logo.png"
            alt="Tactics Solutions Competency Test"
            style={{
              height: 44,
              width: 'auto',
              background: '#ffffff',
              padding: '4px 8px',
              borderRadius: 6,
              display: 'block'
            }}
          />
          <div>
            <h1 className="app-title">Digital &amp; Technology Competency Assessment Platform</h1>
            <p className="app-subtitle">
              Self-Hosted Platform
              {framework?.frameworkVersion ? ` (Framework v${framework.frameworkVersion.versionNumber})` : ''}
            </p>
          </div>
        </div>

        <div className="inline-controls">
          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            <strong>{currentUser.displayName}</strong> ({currentUser.accessRoles.join(', ')})
          </span>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      {framework && (
        <div className="notice-banner" role="note">
          <strong>Development Purpose Notice:</strong> {framework.nonPunitiveNotice}
        </div>
      )}

      <div className="app-shell">
        <aside id="primary-sidebar" className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
          <nav aria-label="Primary navigation" onClick={(e) => {
            if ((e.target as HTMLElement).closest('button')) {
              setMobileMenuOpen(false);
            }
          }}>
            <div className="nav-group">
              <div className="nav-group-title">My Workspace</div>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'assess' ? 'page' : undefined}
                onClick={() => setActiveTab('assess')}
              >
                <span>My Assessments</span>
              </button>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'self' ? 'page' : undefined}
                onClick={() => setActiveTab('self')}
              >
                <span>Self-Rating</span>
              </button>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'report' ? 'page' : undefined}
                onClick={() => {
                  setReportAssignmentId(null);
                  setActiveTab('report');
                }}
              >
                <span>My Report</span>
              </button>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'security' ? 'page' : undefined}
                onClick={() => setActiveTab('security')}
              >
                <span>Account &amp; Security</span>
              </button>
            </div>

            {(isManager || isLeadership || isAdmin) && (
              <div className="nav-group">
                <div className="nav-group-title">Management &amp; Insights</div>
                {(isManager || isAdmin) && (
                  <>
                    <button
                      type="button"
                      className="nav-btn"
                      aria-current={activeTab === 'manager' ? 'page' : undefined}
                      onClick={() => setActiveTab('manager')}
                    >
                      <span>Manager Ratings</span>
                    </button>
                    <button
                      type="button"
                      className="nav-btn"
                      aria-current={activeTab === 'team' ? 'page' : undefined}
                      onClick={() => setActiveTab('team')}
                    >
                      <span>Team Dashboard</span>
                    </button>
                  </>
                )}
                {(isLeadership || isAdmin) && (
                  <button
                    type="button"
                    className="nav-btn"
                    aria-current={activeTab === 'org' ? 'page' : undefined}
                    onClick={() => setActiveTab('org')}
                  >
                    <span>Organisation Dashboard</span>
                  </button>
                )}
              </div>
            )}

            {(canManageQuestions || isAdmin) && (
              <div className="nav-group">
                <div className="nav-group-title">Review &amp; Administration</div>
                {canManageQuestions && (
                  <>
                    <button
                      type="button"
                      className="nav-btn"
                      aria-current={activeTab === 'questions' ? 'page' : undefined}
                      onClick={() => setActiveTab('questions')}
                    >
                      <span>Question Bank</span>
                    </button>
                    <button
                      type="button"
                      className="nav-btn"
                      aria-current={activeTab === 'marking' ? 'page' : undefined}
                      onClick={() => setActiveTab('marking')}
                    >
                      <span>Written Marking</span>
                    </button>
                  </>
                )}
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      className="nav-btn"
                      aria-current={activeTab === 'users' ? 'page' : undefined}
                      onClick={() => setActiveTab('users')}
                    >
                      <span>Users &amp; Cycles</span>
                    </button>
                    <button
                      type="button"
                      className="nav-btn"
                      aria-current={activeTab === 'admin' ? 'page' : undefined}
                      onClick={() => setActiveTab('admin')}
                    >
                      <span>Roles &amp; Targets</span>
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="nav-group">
              <div className="nav-group-title">Framework &amp; Help</div>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'core' ? 'page' : undefined}
                onClick={() => setActiveTab('core')}
              >
                <span>Core Competencies</span>
                <span className="badge">{coreCompetencies.length}</span>
              </button>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'vertical' ? 'page' : undefined}
                onClick={() => setActiveTab('vertical')}
              >
                <span>Vertical Roles</span>
                <span className="badge">{framework?.roles.length ?? 0}</span>
              </button>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'scale' ? 'page' : undefined}
                onClick={() => setActiveTab('scale')}
              >
                <span>Proficiency Scale</span>
              </button>
              <button
                type="button"
                className="nav-btn"
                aria-current={activeTab === 'manual' ? 'page' : undefined}
                onClick={() => setActiveTab('manual')}
              >
                <span>User Manual</span>
              </button>
            </div>
          </nav>
        </aside>

        <main id="main-content" className="main-area">
          {statusMsg && (
            <div className="card" role="status" style={{ borderColor: '#4ac26b', background: '#dafbe1' }}>
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
              {errorMsg}
            </div>
          )}

        {activeTab === 'assess' && (
          <AssessmentHubTab apiFetch={apiFetch} />
        )}

        {activeTab === 'self' && (
          <SelfRatingTab apiFetch={apiFetch} />
        )}

        {activeTab === 'report' && (
          <IndividualReportTab
            apiFetch={apiFetch}
            assignmentId={reportAssignmentId}
          />
        )}

        {activeTab === 'security' && (
          <SecuritySettingsTab
            apiFetch={apiFetch}
            currentUser={currentUser}
            onProfileUpdated={loadData}
          />
        )}

        {activeTab === 'team' && (isManager || isAdmin) && (
          <TeamDashboardTab apiFetch={apiFetch} />
        )}

        {activeTab === 'org' && (isLeadership || isAdmin) && (
          <OrgDashboardTab apiFetch={apiFetch} />
        )}

        {activeTab === 'manager' && (isManager || isAdmin) && (
          <ManagerRatingTab
            apiFetch={apiFetch}
            onOpenReport={(id) => {
              setReportAssignmentId(id);
              setActiveTab('report');
            }}
          />
        )}

        {activeTab === 'marking' && canManageQuestions && (
          <WrittenMarkingTab apiFetch={apiFetch} />
        )}

        {activeTab === 'scale' && framework && (
          <section aria-label="Proficiency scale and scoring thresholds">
            <div className="card">
              <h2>Proficiency Scale (0 to 4)</h2>
              <table>
                <thead>
                  <tr>
                    <th>Level</th>
                    <th>Name</th>
                    <th>Meaning</th>
                  </tr>
                </thead>
                <tbody>
                  {framework.proficiencyLevels.map((lvl) => (
                    <tr key={lvl.level}>
                      <td>{lvl.level}</td>
                      <td><strong>{lvl.name}</strong></td>
                      <td>{lvl.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {framework.frameworkVersion && (
              <div className="card">
                <h2>Configured Knowledge Test Thresholds</h2>
                <p>
                  Level 0: Below {framework.frameworkVersion.scoringThresholds.level1MinPct}% | Level 1:{' '}
                  {framework.frameworkVersion.scoringThresholds.level1MinPct}% to below{' '}
                  {framework.frameworkVersion.scoringThresholds.level2MinPct}% | Level 2:{' '}
                  {framework.frameworkVersion.scoringThresholds.level2MinPct}% to below{' '}
                  {framework.frameworkVersion.scoringThresholds.level3MinPct}% | Level 3:{' '}
                  {framework.frameworkVersion.scoringThresholds.level3MinPct}% and above.
                </p>
                <p>
                  Level 4 (Expert) cannot be earned by test and requires work evidence plus manager and reviewer validation.
                </p>
              </div>
            )}
          </section>
        )}

        {activeTab === 'core' && (
          <section aria-label="Core competencies">
            {coreCompetencies.map((comp) => (
              <article key={comp.id} className="card">
                <div className="card-header">
                  <div>
                    <h2 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>{comp.name}</h2>
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>{comp.description}</p>
                  </div>
                  <div className="inline-controls">
                    <span className="badge">Weight: {comp.weight}</span>
                    {isAdmin && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          const next = prompt(`New weight for "${comp.name}":`, String(comp.weight));
                          if (next !== null && !Number.isNaN(Number(next))) {
                            handleWeightUpdate(comp.id, Number(next));
                          }
                        }}
                      >
                        Edit Weight
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid-2" style={{ marginTop: 14 }}>
                  {comp.indicators.map((ind) => (
                    <div key={ind.id} className="indicator-box">
                      <div className="indicator-level">Level {ind.level}</div>
                      <div>{ind.indicatorText}</div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </section>
        )}

        {activeTab === 'vertical' && framework && (
          <section aria-label="Vertical role competencies">
            <div className="card">
              <div className="grid-2">
                <div>
                  <label htmlFor="role-cat-filter">Category</label>
                  <select
                    id="role-cat-filter"
                    value={roleCategoryFilter}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setRoleCategoryFilter(cat);
                      const first = framework.roles.find((r) => !cat || r.category === cat);
                      if (first) setSelectedRoleId(first.id);
                    }}
                  >
                    <option value="">All Categories ({framework.roles.length})</option>
                    <option value="Digital & Technology">Digital &amp; Technology</option>
                    <option value="Business Domains">Business Domains</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="role-select">Select Job Role</label>
                  <select
                    id="role-select"
                    value={selectedRoleId}
                    onChange={(e) => setSelectedRoleId(e.target.value)}
                  >
                    {framework.roles
                      .filter((r) => !roleCategoryFilter || r.category === roleCategoryFilter)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          [{r.category}] {r.name} {r.isCritical ? '(Critical Role)' : ''}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              {framework.roles.find((r) => r.id === selectedRoleId) && (
                <p style={{ marginBottom: 0, color: 'var(--text-muted)' }}>
                  <span className="badge" style={{ marginRight: 8 }}>
                    {framework.roles.find((r) => r.id === selectedRoleId)?.category}
                  </span>
                  {framework.roles.find((r) => r.id === selectedRoleId)?.description}
                </p>
              )}
            </div>

            {verticalCompetencies.map((comp) => {
              const target = getTarget(selectedRoleId, comp.id);
              if (!authChecked) {
    return <div className="container">Loading...</div>;
  }

  if (!currentUser) {
    return <LoginScreen onSuccess={loadData} />;
  }

  if (currentUser.mustChangePassword) {
    return (
      <ForcePasswordChangeScreen
        displayName={currentUser.displayName}
        email={currentUser.email}
        onSuccess={loadData}
        onLogout={handleLogout}
      />
    );
  }

  return (
                <article key={comp.id} className="card">
                  <div className="card-header">
                    <div>
                      <h2 style={{ margin: '0 0 6px 0', fontSize: '1.1rem' }}>{comp.name}</h2>
                      <p style={{ margin: 0, color: 'var(--text-muted)' }}>{comp.description}</p>
                    </div>
                    <div className="inline-controls">
                      {target && (
                        <>
                          <span className="badge">Target: Level {target.targetLevel}</span>
                          <span className={`badge ${target.status === 'approved' ? 'badge-approved' : 'badge-draft'}`}>
                            {target.status}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="grid-2" style={{ marginTop: 14 }}>
                    {comp.indicators.map((ind) => (
                      <div key={ind.id} className="indicator-box">
                        <div className="indicator-level">Level {ind.level}</div>
                        <div>{ind.indicatorText}</div>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {activeTab === 'questions' && canManageQuestions && framework && (
          <QuestionBankTab
            apiFetch={apiFetch}
            roles={framework.roles}
            competencies={framework.competencies}
          />
        )}

        {activeTab === 'admin' && isAdmin && framework && (
          <section aria-label="Administrator role and target management">
            <div className="card">
              <h2>OpenRouter AI Configuration</h2>
              <p style={{ color: 'var(--text-muted)', marginTop: 0 }}>
                Configure the OpenRouter model ID. API keys are held strictly as server secrets (`OPENROUTER_API_KEY`). Requests request zero data retention (`data_collection: deny`). The platform remains fully functional if AI is unavailable.
              </p>
              <div className="inline-controls">
                <input
                  type="text"
                  placeholder="e.g. google/gemini-2.5-flash"
                  value={aiModelInput}
                  onChange={(e) => setAiModelInput(e.target.value)}
                  style={{ maxWidth: 360 }}
                  aria-label="OpenRouter model ID"
                />
                <button
                  type="button"
                  className="btn"
                  onClick={async () => {
                    await apiFetch('/api/ai/config', {
                      method: 'PUT',
                      body: JSON.stringify({ model: aiModelInput })
                    });
                    setStatusMsg('AI model configuration updated.');
                  }}
                >
                  Save AI Model
                </button>
              </div>
            </div>

            <div className="card">
              <h2>Add New Job Role (No Code Changes Required)</h2>
              <form onSubmit={handleCreateRole} className="grid-2">
                <div>
                  <label htmlFor="new-role-name">Role Name</label>
                  <input
                    id="new-role-name"
                    type="text"
                    required
                    placeholder="e.g. AI Solution Architect"
                    value={newRoleName}
                    onChange={(e) => {
                      setNewRoleName(e.target.value);
                      setNewRoleSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '')
                      );
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="new-role-slug">Role Slug</label>
                  <input
                    id="new-role-slug"
                    type="text"
                    required
                    value={newRoleSlug}
                    onChange={(e) => setNewRoleSlug(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="new-role-cat">Category</label>
                  <select
                    id="new-role-cat"
                    value={newRoleCategory}
                    onChange={(e) => setNewRoleCategory(e.target.value)}
                  >
                    <option value="Digital & Technology">Digital &amp; Technology</option>
                    <option value="Business Domains">Business Domains</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="new-role-desc">Description</label>
                  <input
                    id="new-role-desc"
                    type="text"
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <input
                      type="checkbox"
                      checked={newRoleCritical}
                      onChange={(e) => setNewRoleCritical(e.target.checked)}
                    />
                    Critical Role
                  </label>
                  <button type="submit" className="btn">
                    Create Role
                  </button>
                </div>
              </form>
            </div>

            <div className="card">
              <h2>Edit Role Target Levels</h2>
              <div style={{ marginBottom: 14 }}>
                <label htmlFor="admin-role-select">Role</label>
                <select
                  id="admin-role-select"
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                >
                  {framework.roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <table>
                <thead>
                  <tr>
                    <th>Tier</th>
                    <th>Competency</th>
                    <th>Target Level (0 to 4)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {[...coreCompetencies, ...verticalCompetencies].map((comp) => {
                    const target = getTarget(selectedRoleId, comp.id);
                    const lvl = target?.targetLevel ?? 2;
                    const st = target?.status ?? 'draft';
                    if (!authChecked) {
    return <div className="container">Loading...</div>;
  }

  if (!currentUser) {
    return <LoginScreen onSuccess={loadData} />;
  }

  if (currentUser.mustChangePassword) {
    return (
      <ForcePasswordChangeScreen
        displayName={currentUser.displayName}
        email={currentUser.email}
        onSuccess={loadData}
        onLogout={handleLogout}
      />
    );
  }

  return (
                      <tr key={comp.id}>
                        <td>{comp.tier === 'core' ? 'Core' : 'Vertical'}</td>
                        <td>{comp.name}</td>
                        <td>
                          <select
                            aria-label={`Target level for ${comp.name}`}
                            value={lvl}
                            onChange={(e) =>
                              handleTargetChange(selectedRoleId, comp.id, Number(e.target.value), st)
                            }
                          >
                            {[0, 1, 2, 3, 4].map((n) => (
                              <option key={n} value={n}>
                                Level {n}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <span className={`badge ${st === 'approved' ? 'badge-approved' : 'badge-draft'}`}>
                            {st}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() =>
                              handleTargetChange(
                                selectedRoleId,
                                comp.id,
                                lvl,
                                st === 'draft' ? 'approved' : 'draft'
                              )
                            }
                          >
                            {st === 'draft' ? 'Mark Approved' : 'Revert to Draft'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 style={{ margin: 0 }}>Recent Audit Log</h2>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={async () => {
                    const data = await apiFetch('/api/audit-logs');
                    setAuditLogs(data.logs || []);
                  }}
                >
                  Load Audit Logs
                </button>
              </div>
              {auditLogs.length > 0 && (
                <table style={{ marginTop: 12 }}>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Entity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.slice(0, 20).map((log) => (
                      <tr key={log.id}>
                        <td>{new Date(log.created_at).toLocaleString()}</td>
                        <td>{log.actor_name || 'System'}</td>
                        <td><code>{log.action}</code></td>
                        <td>{log.entity_type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}
        {activeTab === 'users' && isAdmin && framework && (
          <UserAdminTab apiFetch={apiFetch} roles={framework.roles} />
        )}

        {activeTab === 'manual' && (
          <UserManualTab accessRoles={currentUser?.accessRoles || []} />
        )}
        </main>
      </div>
    </>
  );
}
