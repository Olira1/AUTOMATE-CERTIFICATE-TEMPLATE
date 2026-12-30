import { Activity, ArrowRight, ArrowUpRight, Clock3, ShieldCheck, UserCheck, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../app/providers/AuthProvider'
import { useDemoData } from '../../app/providers/DemoDataProvider'
import { initials, roleName } from './systemAdminUtils'

export default function SystemAdminDashboard() {
  const { user } = useAuth()
  const { data } = useDemoData()
  if (!user) return null
  const students = data.users.filter((account) => account.role === 'student')
  const fashionAdmins = data.users.filter((account) => account.role === 'fashion_admin')
  const active = data.users.filter((account) => account.status === 'active').length
  const inactive = data.users.length - active
  const total = data.users.length || 1
  const studentPercent = Math.round(students.length / total * 100)
  const adminPercent = Math.round(fashionAdmins.length / total * 100)
  const systemPercent = Math.max(0, 100 - studentPercent - adminPercent)
  const actions = [...data.auditEvents].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)).slice(0, 6)
  const newest = [...data.users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
  const cards = [
    { label: 'Total accounts', value: data.users.length, detail: 'All registered users', icon: UsersRound, tone: 'orange' },
    { label: 'Fashion admins', value: fashionAdmins.length, detail: 'Center administrators', icon: UserCheck, tone: 'blue' },
    { label: 'Student accounts', value: students.length, detail: 'Registered learners', icon: UsersRound, tone: 'green' },
    { label: 'Recent activities', value: data.auditEvents.length, detail: 'Recorded system events', icon: Activity, tone: 'violet' },
  ]

  return <>
    <div className="page-heading"><div><div className="eyebrow">PLATFORM ADMINISTRATION</div><h1>System overview</h1><p>Monitor account activity and keep the platform organized.</p></div><div className="heading-actions"><span className="system-date-chip"><Clock3 size={14} /> {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span><Link className="button button-primary" to="/system/users"><UsersRound size={15} /> Manage users</Link></div></div>
    <div className="metric-grid">{cards.map(({ label, value, detail, icon: Icon, tone }) => <article className="metric-card" key={label}><div className="metric-top"><span>{label}</span><span className={`metric-icon ${tone}`}><Icon size={18} /></span></div><div className="metric-value">{value}</div><div className="metric-foot"><span className="metric-trend neutral"><ArrowUpRight size={13} /> Platform</span><span>{detail}</span></div></article>)}</div>
    <div className="dashboard-grid system-dashboard-grid"><section className="surface-card system-accounts-card"><div className="surface-head"><div><h2>Account distribution</h2><p>Breakdown by supported account type.</p></div><Link className="text-link no-top-margin" to="/system/users">View accounts <ArrowRight size={14} /></Link></div><div className="distribution-content"><div className="distribution-ring" style={{ background: `conic-gradient(#f47716 0 ${studentPercent}%, #7188bf ${studentPercent}% ${studentPercent + adminPercent}%, #8dbba7 ${studentPercent + adminPercent}% ${studentPercent + adminPercent + systemPercent}%, #eef0f3 ${studentPercent + adminPercent + systemPercent}% 100%)` }}><div><strong>{data.users.length}</strong><small>accounts</small></div></div><div className="distribution-legend"><DistributionItem color="orange" label="Students" value={students.length} /><DistributionItem color="blue" label="Fashion admins" value={fashionAdmins.length} /><DistributionItem color="green" label="System admins" value={data.users.filter((account) => account.role === 'system_admin').length} /></div></div></section><section className="surface-card account-status-card"><div className="surface-head"><div><h2>Account status</h2><p>Activation overview across user accounts.</p></div><ShieldCheck size={18} className="head-accent" /></div><div className="status-summary"><div className="status-summary-count"><strong>{active}</strong><span>Active accounts</span></div><div className="status-progress"><i style={{ width: `${Math.round(active / total * 100)}%` }} /></div><div className="status-summary-foot"><span><i className="status-key active-key" /> Active <strong>{active}</strong></span><span><i className="status-key inactive-key" /> Inactive <strong>{inactive}</strong></span></div></div><div className="admin-shortcut"><span className="shortcut-icon"><ShieldCheck size={16} /></span><div><strong>Demo security controls</strong><small>Review the illustrative account safeguards.</small></div><Link to="/system/security" aria-label="Open security"><ArrowRight size={15} /></Link></div></section></div>
    <div className="lower-grid system-lower-grid"><section className="surface-card table-card"><div className="surface-head"><div><h2>Recent administrative activity</h2><p>Latest events recorded in this workspace.</p></div><Link className="text-link no-top-margin" to="/system/audit">Full audit log <ArrowRight size={14} /></Link></div><div className="admin-activity-list">{actions.map((event) => { const actor = data.users.find((account) => account.id === event.actorUserId); return <div className="admin-activity-row" key={event.id}><span className="activity-marker"><Activity size={13} /></span><div><strong>{event.action}</strong><small>{actor?.name ?? 'System'} <span>·</span> {event.target}</small></div><time>{new Date(event.occurredAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</time></div> })}</div></section><section className="surface-card table-card new-users-card"><div className="surface-head"><div><h2>Recently added accounts</h2><p>New users registered on the platform.</p></div><Link className="text-link no-top-margin" to="/system/users">View all <ArrowRight size={14} /></Link></div><div className="new-account-list">{newest.map((account, index) => <div className="new-account-row" key={account.id}><span className={`person-avatar avatar-tone-${index % 4}`}>{initials(account.name)}</span><div><strong>{account.name}</strong><small>{roleName(account.role)}</small></div><span className={`mini-status ${account.status}`}>{account.status}</span></div>)}</div></section></div>
  </>
}

function DistributionItem({ color, label, value }: { color: string; label: string; value: number }) {
  return <div className="distribution-item"><span className={`legend-dot ${color}`} /><span>{label}</span><strong>{value}</strong></div>
}
