import { useEffect, useState, useCallback } from 'react';
import type { RoleDto, AccessRole } from '@competency/shared';

interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  staffCode: string | null;
  departmentFunction: string;
  managerId: string | null;
  primaryRoleId: string | null;
  secondaryRoleId: string | null;
  isActive: boolean;
  isAnonymised: boolean;
  accessRoles: AccessRole[];
}

interface CycleItem {
  id: string;
  name: string;
  starts_at: string;
  ends_at: string;
  status: string;
  assigned_count: number;
}

const ALL_ACCESS_ROLES: { value: AccessRole; label: string }[] = [
  { value: 'staff', label: 'Staff' },
  { value: 'manager', label: 'Manager' },
  { value: 'sme_reviewer', label: 'SME Reviewer' },
  { value: 'admin', label: 'Administrator' },
  { value: 'leadership', label: 'Leadership' }
];

interface Props {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
  roles: RoleDto[];
}

export default function UserAdminTab({ apiFetch, roles }: Props) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [cycles, setCycles] = useState<CycleItem[]>([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Create user form
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [staffCode, setStaffCode] = useState('');
  const [tempPassword, setTempPassword] = useState('');
  const [deptFn, setDeptFn] = useState('Platform & AI Engineering');
  const [primaryRoleId, setPrimaryRoleId] = useState('');
  const [secondaryRoleId, setSecondaryRoleId] = useState('');
  const [managerId, setManagerId] = useState('');
  const [accessRoles, setAccessRoles] = useState<AccessRole[]>(['staff']);

  // Create cycle form
  const [cycleName, setCycleName] = useState('');

  // Edit user state
  const [hideInactive, setHideInactive] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState('');
  const [editName, setEditName] = useState('');
  const [editStaffCode, setEditStaffCode] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editPrimaryRole, setEditPrimaryRole] = useState('');
  const [editSecondaryRole, setEditSecondaryRole] = useState('');
  const [editManager, setEditManager] = useState('');
  const [editActive, setEditActive] = useState(true);
  const [editPassword, setEditPassword] = useState('');
  const [editAccessRoles, setEditAccessRoles] = useState<AccessRole[]>(['staff']);

  const load = useCallback(async () => {
    try {
      setErr('');
      const [uData, cData] = await Promise.all([
        apiFetch('/api/admin/users'),
        apiFetch('/api/admin/cycles')
      ]);
      setUsers(uData.users || []);
      setCycles(cData.cycles || []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load user administration.');
    }
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleNewRole = (role: AccessRole) => {
    setAccessRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setMsg('');
      setErr('');
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          email,
          displayName,
          staffCode: staffCode || null,
          ...(tempPassword.trim() ? { password: tempPassword } : {}),
          departmentFunction: deptFn,
          primaryRoleId: primaryRoleId || null,
          secondaryRoleId: secondaryRoleId || null,
          managerId: managerId || null,
          accessRoles: accessRoles.length > 0 ? accessRoles : ['staff']
        })
      });
      setEmail('');
      setDisplayName('');
      setStaffCode('');
      setTempPassword('');
      setPrimaryRoleId('');
      setSecondaryRoleId('');
      setManagerId('');
      setAccessRoles(['staff']);
      setMsg('User created and assigned to open assessment cycles.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to create user.');
    }
  };

  const handleUpdateUserRoles = async (userId: string, nextRoles: AccessRole[]) => {
    if (nextRoles.length === 0) return;
    try {
      setMsg('');
      setErr('');
      await apiFetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ accessRoles: nextRoles })
      });
      setMsg('User access roles updated.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to update access roles.');
    }
  };

  const startEditUser = (u: AdminUser) => {
    setEditingUserId(u.id);
    setEditEmail(u.email);
    setEditName(u.displayName);
    setEditStaffCode(u.staffCode || '');
    setEditDept(u.departmentFunction);
    setEditPrimaryRole(u.primaryRoleId || '');
    setEditSecondaryRole(u.secondaryRoleId || '');
    setEditManager(u.managerId || '');
    setEditActive(u.isActive);
    setEditPassword('');
    setEditAccessRoles(u.accessRoles.length > 0 ? u.accessRoles : ['staff']);
  };

  const handleDeleteUser = async (user: AdminUser) => {
    if (!window.confirm(`Delete user "${user.displayName}" (${user.email})? This cannot be undone.`)) {
      return;
    }
    try {
      setMsg('');
      setErr('');
      await apiFetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
      if (editingUserId === user.id) {
        setEditingUserId(null);
      }
      setMsg(`Deleted user "${user.displayName}".`);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to delete user.');
    }
  };

  const handleResetAssessment = async (user: AdminUser) => {
    if (
      !window.confirm(
        `Reset submitted test sessions and test scores for "${user.displayName}" in open cycles so they can retake the assessment?`
      )
    ) {
      return;
    }
    try {
      setMsg('');
      setErr('');
      const res = await apiFetch(`/api/admin/users/${user.id}/reset-assessment`, {
        method: 'POST',
        body: JSON.stringify({ clearRatings: false })
      });
      setMsg(`Reset ${res.sessionsVoided ?? 0} test session(s) for "${user.displayName}".`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to reset assessment.');
    }
  };

  const visibleUsers = hideInactive ? users.filter((u) => u.isActive && !u.isAnonymised) : users;

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUserId) return;
    try {
      setMsg('');
      setErr('');
      await apiFetch(`/api/admin/users/${editingUserId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          email: editEmail,
          displayName: editName,
          staffCode: editStaffCode || null,
          departmentFunction: editDept,
          primaryRoleId: editPrimaryRole || null,
          secondaryRoleId: editSecondaryRole || null,
          managerId: editManager || null,
          isActive: editActive,
          accessRoles: editAccessRoles.length > 0 ? editAccessRoles : ['staff'],
          ...(editPassword.trim() ? { password: editPassword.trim() } : {})
        })
      });
      setEditingUserId(null);
      setMsg('User details updated.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to update user.');
    }
  };

  const handleCreateCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setMsg('');
      setErr('');
      await apiFetch('/api/assessments/cycles', {
        method: 'POST',
        body: JSON.stringify({ name: cycleName || undefined })
      });
      setCycleName('');
      setMsg('Assessment cycle opened and assigned to active users.');
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to create cycle.');
    }
  };

  return (
    <section aria-label="User and Cycle Administration">
      {msg && (
        <div className="card" role="status" style={{ borderColor: '#4ac26b', background: '#dafbe1' }}>
          {msg}
        </div>
      )}
      {err && (
        <div className="card" role="alert" style={{ borderColor: '#ff8182', background: '#ffebe9' }}>
          {err}
        </div>
      )}

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Add User / Assign Roles</h2>
        <form onSubmit={handleCreateUser}>
          <div className="grid-2">
            <div>
              <label htmlFor="u-name">Full Name</label>
              <input
                id="u-name"
                type="text"
                required
                placeholder="e.g. Jordan Lee"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="u-email">Corporate Email</label>
              <input
                id="u-email"
                type="text"
                required
                placeholder="e.g. jordan.lee@example.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="u-code">Staff ID (Optional)</label>
              <input
                id="u-code"
                type="text"
                placeholder="e.g. DT-1005"
                value={staffCode}
                onChange={(e) => setStaffCode(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="u-dept">Department / Function</label>
              <input
                id="u-dept"
                type="text"
                required
                value={deptFn}
                onChange={(e) => setDeptFn(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="u-temp-pw">Temporary Password (Password Mode)</label>
              <input
                id="u-temp-pw"
                type="password"
                minLength={12}
                placeholder="Minimum 12 characters (user must change on first login)"
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="u-role1">Primary Job Role</label>
              <select
                id="u-role1"
                value={primaryRoleId}
                onChange={(e) => setPrimaryRoleId(e.target.value)}
              >
                <option value="">None (Core only)</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="u-role2">Secondary Job Role (Optional)</label>
              <select
                id="u-role2"
                value={secondaryRoleId}
                onChange={(e) => setSecondaryRoleId(e.target.value)}
              >
                <option value="">None</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="u-mgr">Manager</label>
              <select id="u-mgr" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
                <option value="">No manager</option>
                {users
                  .filter((u) => !u.isAnonymised)
                  .map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.displayName}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Platform Access Roles
              </span>
              <div className="inline-controls">
                {ALL_ACCESS_ROLES.map((ar) => (
                  <label key={ar.value} style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 400 }}>
                    <input
                      type="checkbox"
                      checked={accessRoles.includes(ar.value)}
                      onChange={() => toggleNewRole(ar.value)}
                    />
                    {ar.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button type="submit" className="btn">
              Add User
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Directory &amp; Access Roles ({visibleUsers.length}{hideInactive ? ` of ${users.length}` : ''})</h2>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={hideInactive}
              onChange={(e) => setHideInactive(e.target.checked)}
            />
            Hide inactive users
          </label>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Name &amp; Email</th>
                <th>Function</th>
                <th>Job Roles</th>
                <th>Access Roles (click to toggle)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.displayName}</strong>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {u.email}
                      {u.staffCode ? ` (${u.staffCode})` : ''}
                    </div>
                  </td>
                  <td>{u.departmentFunction}</td>
                  <td>
                    {roles.find((r) => r.id === u.primaryRoleId)?.name || 'Core only'}
                    {u.secondaryRoleId
                      ? ` + ${roles.find((r) => r.id === u.secondaryRoleId)?.name || ''}`
                      : ''}
                  </td>
                  <td>
                    <div className="inline-controls">
                      {ALL_ACCESS_ROLES.map((ar) => {
                        const active = u.accessRoles.includes(ar.value);
                        return (
                          <button
                            key={ar.value}
                            type="button"
                            className={`badge ${active ? 'badge-approved' : ''}`}
                            style={{ cursor: 'pointer', border: '1px solid var(--border)' }}
                            onClick={() => {
                              const next = active
                                ? u.accessRoles.filter((x) => x !== ar.value)
                                : [...u.accessRoles, ar.value];
                              handleUpdateUserRoles(u.id, next);
                            }}
                          >
                            {ar.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-approved' : 'badge-critical'}`}>
                      {u.isAnonymised ? 'Anonymised' : u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="inline-controls">
                      {!u.isAnonymised && (
                        <>
                          <button type="button" className="btn btn-secondary" onClick={() => startEditUser(u)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => handleResetAssessment(u)}
                          >
                            Reset Test
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ color: '#cf222e', borderColor: '#ff8182' }}
                        onClick={() => handleDeleteUser(u)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {editingUserId && (
          <form onSubmit={handleSaveUserEdit} className="indicator-box" style={{ marginTop: 16 }}>
            <h3 style={{ marginTop: 0 }}>Edit User</h3>
            <div className="grid-2">
              <div>
                <label htmlFor="eu-name">Full Name</label>
                <input id="eu-name" type="text" required value={editName} onChange={(e) => setEditName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="eu-email">Corporate Email</label>
                <input id="eu-email" type="text" required value={editEmail} onChange={(e) => setEditEmail(e.target.value)} />
              </div>
              <div>
                <label htmlFor="eu-code">Staff ID</label>
                <input id="eu-code" type="text" value={editStaffCode} onChange={(e) => setEditStaffCode(e.target.value)} />
              </div>
              <div>
                <label htmlFor="eu-dept">Department / Function</label>
                <input id="eu-dept" type="text" required value={editDept} onChange={(e) => setEditDept(e.target.value)} />
              </div>
              <div>
                <label htmlFor="eu-r1">Primary Role</label>
                <select id="eu-r1" value={editPrimaryRole} onChange={(e) => setEditPrimaryRole(e.target.value)}>
                  <option value="">None (Core only)</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eu-r2">Secondary Role</label>
                <select id="eu-r2" value={editSecondaryRole} onChange={(e) => setEditSecondaryRole(e.target.value)}>
                  <option value="">None</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eu-mgr">Manager</label>
                <select id="eu-mgr" value={editManager} onChange={(e) => setEditManager(e.target.value)}>
                  <option value="">No manager</option>
                  {users.filter((x) => !x.isAnonymised && x.id !== editingUserId).map((x) => (
                    <option key={x.id} value={x.id}>{x.displayName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="eu-pw">Reset Password (optional, min 12 chars)</label>
                <input
                  id="eu-pw"
                  type="password"
                  minLength={12}
                  placeholder="Leave blank to keep current password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  style={{ width: '100%', padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 6 }}
                />
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                Platform Access Roles
              </span>
              <div className="inline-controls">
                {ALL_ACCESS_ROLES.map((ar) => (
                  <label key={ar.value} style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 400 }}>
                    <input
                      type="checkbox"
                      checked={editAccessRoles.includes(ar.value)}
                      onChange={() =>
                        setEditAccessRoles((prev) =>
                          prev.includes(ar.value)
                            ? prev.length > 1
                              ? prev.filter((r) => r !== ar.value)
                              : prev
                            : [...prev, ar.value]
                        )
                      }
                    />
                    {ar.label}
                  </label>
                ))}
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12 }}>
              <input type="checkbox" checked={editActive} onChange={(e) => setEditActive(e.target.checked)} />
              Account Active
            </label>
            <div className="inline-controls" style={{ marginTop: 12 }}>
              <button type="submit" className="btn">Save User</button>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingUserId(null)}>Cancel</button>
            </div>
          </form>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Assessment Cycles</h2>
        <form onSubmit={handleCreateCycle} className="inline-controls" style={{ marginBottom: 14 }}>
          <input
            type="text"
            placeholder="e.g. 2027 H1 D&T Competency Cycle"
            value={cycleName}
            onChange={(e) => setCycleName(e.target.value)}
            style={{ maxWidth: 340 }}
          />
          <button type="submit" className="btn">
            Open New Cycle
          </button>
        </form>
        <table>
          <thead>
            <tr>
              <th>Cycle Name</th>
              <th>Status</th>
              <th>Assigned Staff</th>
            </tr>
          </thead>
          <tbody>
            {cycles.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td><span className="badge badge-approved">{c.status}</span></td>
                <td>{c.assigned_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
