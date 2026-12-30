import { Check, ChevronDown, Eye, Filter, Pencil, Plus, Search, Shield, UserRound, UserRoundX, UsersRound, X } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../../app/providers/AuthProvider'
import { useDemoData } from '../../app/providers/DemoDataProvider'
import { appendSystemAudit, createRecordId, formatDate, initials, roleName } from './systemAdminUtils'
import type { AccountStatus, User, UserRole } from '../../types/domain'

type DialogState = { kind: 'view' | 'edit'; user: User } | { kind: 'create' } | null

export default function SystemUsersPage() {
  const { user: actor } = useAuth()
  const { data, updateData } = useDemoData()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dialog, setDialog] = useState<DialogState>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const filtered = useMemo(() => data.users.filter((account) => {
    const searchText = `${account.name} ${account.email} ${account.phone ?? ''} ${account.studentId ?? ''}`.toLowerCase()
    return searchText.includes(search.toLowerCase().trim())
      && (roleFilter === 'all' || account.role === roleFilter)
      && (statusFilter === 'all' || account.status === statusFilter)
  }).sort((a, b) => a.name.localeCompare(b.name)), [data.users, roleFilter, search, statusFilter])

  function toggleStatus(account: User) {
    if (!actor) return
    const nextStatus: AccountStatus = account.status === 'active' ? 'inactive' : 'active'
    const nextUsers = data.users.map((item) => item.id === account.id ? { ...item, status: nextStatus } : item)
    updateData({ ...data, users: nextUsers, auditEvents: appendSystemAudit(data, actor, nextStatus === 'active' ? 'Activated user account' : 'Deactivated user account', account.name) })
    setNotice(`${account.name}’s account is now ${nextStatus}.`)
    setError('')
  }

  function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!actor || !dialog || dialog.kind === 'view') return
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim().toLowerCase()
    const phone = String(form.get('phone') ?? '').trim()
    const duplicate = data.users.some((account) => account.email.toLowerCase() === email && (dialog.kind === 'create' || account.id !== dialog.user.id))
    if (duplicate) {
      setError('That email address is already connected to an account.')
      return
    }
    if (dialog.kind === 'create') {
      const role = String(form.get('role')) as UserRole
      const studentNumber = data.users.filter((account) => account.role === 'student').length + 1
      const nextUser: User = {
        id: createRecordId('user'), name, email, phone, role, status: 'active', createdAt: new Date().toISOString(),
        ...(role === 'student' ? { studentId: `FD-2026-${String(studentNumber).padStart(3, '0')}` } : {}),
      }
      const next = { ...data, users: [...data.users, nextUser] }
      updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Created user account', nextUser.name) })
      setNotice(`${nextUser.name}’s account was created.`)
    } else {
      const original = dialog.user
      const nextUsers = data.users.map((account) => account.id === original.id ? { ...account, name, email, phone } : account)
      const next = { ...data, users: nextUsers }
      updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Updated user account', name) })
      setNotice(`${name}’s account details were updated.`)
    }
    setDialog(null)
    setError('')
  }

  const roleCounts: [string, string, number][] = [
    ['All accounts', 'all', data.users.length],
    ['System Admins', 'system_admin', data.users.filter((account) => account.role === 'system_admin').length],
    ['Fashion Admins', 'fashion_admin', data.users.filter((account) => account.role === 'fashion_admin').length],
    ['Students', 'student', data.users.filter((account) => account.role === 'student').length],
  ]

  return <>
    <div className="page-heading"><div><div className="eyebrow">PLATFORM ADMINISTRATION</div><h1>User management</h1><p>Create, review, and maintain platform user accounts.</p></div><button className="button button-primary" onClick={() => { setDialog({ kind: 'create' }); setError('') }}><Plus size={15} /> Create account</button></div>
    {notice && <div className="inline-notice"><span><Check size={14} /></span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={14} /></button></div>}
    <div className="user-stat-row">{roleCounts.map(([label, filter, value], index) => <button key={filter} className={`user-stat ${roleFilter === filter ? 'selected' : ''}`} onClick={() => setRoleFilter(filter)}><span className={`user-stat-icon user-stat-tone-${index}`}><UsersRound size={16} /></span><span><small>{label}</small><strong>{value}</strong></span></button>)}</div>
    <section className="surface-card users-panel"><div className="users-panel-head"><div><h2>Registered accounts <span>{filtered.length}</span></h2><p>Search and filter users, then open a record to manage it.</p></div></div><div className="user-filters"><label className="user-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, phone, or ID" /></label><label className="select-filter"><Filter size={14} /><select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} aria-label="Filter by account type"><option value="all">All account types</option><option value="system_admin">System Admin</option><option value="fashion_admin">Fashion Design Admin</option><option value="student">Student</option></select><ChevronDown size={13} /></label><label className="select-filter"><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by account status"><option value="all">Any status</option><option value="active">Active</option><option value="inactive">Inactive</option></select><ChevronDown size={13} /></label></div>
      <div className="table-scroll"><table className="data-table users-table"><thead><tr><th>ACCOUNT</th><th>ACCOUNT TYPE</th><th>CONTACT</th><th>CREATED</th><th>STATUS</th><th className="actions-column">ACTIONS</th></tr></thead><tbody>{filtered.map((account, index) => <tr key={account.id}><td><div className="person-cell"><span className={`person-avatar avatar-tone-${index % 4}`}>{initials(account.name)}</span><span><strong>{account.name}</strong><small>{account.studentId ?? account.id.slice(0, 13)}</small></span></div></td><td><span className={`account-role role-${account.role}`}>{account.role === 'system_admin' ? <Shield size={12} /> : account.role === 'fashion_admin' ? <UserRound size={12} /> : <UsersRound size={12} />}{roleName(account.role)}</span></td><td><div className="contact-cell"><span>{account.email}</span>{account.phone && <small>{account.phone}</small>}</div></td><td>{formatDate(account.createdAt)}</td><td><span className={`status-badge ${account.status === 'active' ? 'status-active' : 'status-inactive'}`}><i /> {account.status === 'active' ? 'Active' : 'Inactive'}</span></td><td><div className="account-actions"><button className="table-action" onClick={() => setDialog({ kind: 'view', user: account })} aria-label={`View ${account.name}`} title="View details"><Eye size={14} /></button><button className="table-action" onClick={() => { setDialog({ kind: 'edit', user: account }); setError('') }} aria-label={`Edit ${account.name}`} title="Edit account"><Pencil size={14} /></button><button className={`table-action ${account.status === 'active' ? 'action-deactivate' : 'action-activate'}`} onClick={() => toggleStatus(account)} aria-label={`${account.status === 'active' ? 'Deactivate' : 'Activate'} ${account.name}`} title={account.status === 'active' ? 'Deactivate account' : 'Activate account'}>{account.status === 'active' ? <UserRoundX size={14} /> : <Check size={14} />}</button></div></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="users-empty"><Search size={20} /><strong>No accounts match those filters.</strong><span>Try a different search or account type.</span></div>}</div>
    </section>
    {dialog && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="user-dialog-title"><div className="modal-head"><div><span className="eyebrow">USER ACCOUNT</span><h2 id="user-dialog-title">{dialog.kind === 'create' ? 'Create an account' : dialog.kind === 'edit' ? 'Edit account details' : 'Account details'}</h2></div><button className="icon-button" onClick={() => setDialog(null)} aria-label="Close dialog"><X size={18} /></button></div>{dialog.kind === 'view' ? <UserDetails account={dialog.user} onEdit={() => setDialog({ kind: 'edit', user: dialog.user })} /> : <form onSubmit={saveAccount} className="account-form"><label>Full name<input name="name" required maxLength={100} defaultValue={dialog.kind === 'edit' ? dialog.user.name : ''} placeholder="Enter full name" /></label><label>Email address<input type="email" name="email" required maxLength={160} defaultValue={dialog.kind === 'edit' ? dialog.user.email : ''} placeholder="name@example.com" /></label><label>Phone number <span className="optional-label">Optional</span><input name="phone" maxLength={40} defaultValue={dialog.kind === 'edit' ? dialog.user.phone ?? '' : ''} placeholder="+251 ..." /></label><label>Account type{dialog.kind === 'edit' ? <div className="fixed-role"><Shield size={14} /> {roleName(dialog.user.role)} <span>Type is fixed after account creation to preserve linked records.</span></div> : <select name="role" defaultValue="student"><option value="student">Student</option><option value="fashion_admin">Fashion Design Admin</option><option value="system_admin">System Admin</option></select>}</label>{error && <div className="form-error">{error}</div>}<div className="form-help"><Shield size={14} /> Demo accounts do not use passwords or real authentication credentials.</div><div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="button button-primary">{dialog.kind === 'create' ? 'Create account' : 'Save changes'}</button></div></form>}</section></div>}
  </>
}

function UserDetails({ account, onEdit }: { account: User; onEdit: () => void }) {
  return <div className="user-detail-view"><div className="user-detail-identity"><span className="user-detail-avatar">{initials(account.name)}</span><div><h3>{account.name}</h3><span className={`status-badge ${account.status === 'active' ? 'status-active' : 'status-inactive'}`}><i /> {account.status}</span></div></div><div className="detail-grid"><Detail label="Account type" value={roleName(account.role)} /><Detail label="Email address" value={account.email} /><Detail label="Phone number" value={account.phone || 'Not provided'} /><Detail label="Student ID" value={account.studentId || 'Not applicable'} /><Detail label="Created" value={formatDate(account.createdAt)} /><Detail label="Account ID" value={account.id} /></div><div className="modal-actions"><button className="button button-outline" onClick={onEdit}><Pencil size={14} /> Edit details</button></div></div>
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="detail-item"><small>{label}</small><strong>{value}</strong></div>
}
