import { ArrowRight, Award, BookOpenCheck, Check, Scissors, ShieldCheck, Sparkles, UsersRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { BrandMark } from '../../components/common/BrandMark'
import { roleHome, roleLabel } from '../../hooks/useRoleRoute'
import { useAuth } from '../../app/providers/AuthProvider'
import { useDemoData } from '../../app/providers/DemoDataProvider'
import type { User, UserRole } from '../../types/domain'

const roles: { role: UserRole; initials: string; description: string; icon: typeof ShieldCheck }[] = [
  { role: 'system_admin', initials: 'SA', description: 'Manage platform users and system settings.', icon: ShieldCheck },
  { role: 'fashion_admin', initials: 'FA', description: 'Manage students, training, fees, and certificates.', icon: Scissors },
  { role: 'student', initials: 'ST', description: 'View your training progress, payments, and certificates.', icon: BookOpenCheck },
]

export default function LandingPage() {
  const { user, signInAs } = useAuth()
  const { data } = useDemoData()
  const navigate = useNavigate()
  if (user) {
    return <div className="landing-wrap"><header className="landing-nav"><BrandMark /><button className="button button-quiet" onClick={() => { navigate(roleHome[user.role]) }}>Open workspace <ArrowRight size={16} /></button></header><LandingHero /><section className="portal-section"><div className="section-heading"><span className="eyebrow">YOUR WORKSPACE</span><h2>Continue where you left off</h2><p>Choose a demo portal to explore its workspace.</p></div><RoleCards users={data.users} onChoose={(role, userId) => { signInAs(role, userId); navigate(roleHome[role]) }} /></section></div>
  }
  return <div className="landing-wrap"><header className="landing-nav"><BrandMark /><div className="nav-right"><Link className="public-verify-link" to="/verify">Verify a certificate <ArrowRight size={14} /></Link><span className="nav-divider" /><span className="status-pill"><i /> Demo environment</span><span className="nav-divider" /><span className="nav-small">Addis Ababa, Ethiopia</span></div></header><LandingHero /><section className="portal-section"><div className="section-heading"><span className="eyebrow">CHOOSE A WORKSPACE</span><h2>Welcome to your center</h2><p>Select a demo role to enter the certificate management workspace.</p></div><RoleCards users={data.users} onChoose={(role, userId) => { signInAs(role, userId); navigate(roleHome[role]) }} /></section><footer className="landing-footer"><span>© 2026 Atelier Fashion Training Center</span><span>Built for organized learning and trusted credentials</span></footer></div>
}

function LandingHero() {
  return <section className="landing-hero"><div className="hero-copy"><div className="hero-kicker"><span><Award size={15} /> Student records</span><span><Check size={15} /> Trusted certificates</span></div><h1>Every skill has<br /><em>a story.</em></h1><p>A clear, considered place to manage fashion training, student progress, payments, and credentials.</p><div className="hero-actions"><a className="button button-primary" href="#workspaces">Explore workspaces <ArrowRight size={17} /></a><span className="hero-note"><Sparkles size={15} /> A practical demo for your team</span></div><div className="hero-stats"><div><UsersRound size={18} /><span><strong>One connected</strong><small>student journey</small></span></div><div><BookOpenCheck size={18} /><span><strong>Clear progress</strong><small>from enrollment to award</small></span></div><div><ShieldCheck size={18} /><span><strong>Easy to verify</strong><small>digital credentials</small></span></div></div></div><div className="hero-art" aria-label="Fashion training illustration"><div className="art-topline"><span>ATELIER / LEARNING</span><span>EST. 2026</span></div><div className="art-ring ring-one" /><div className="art-ring ring-two" /><div className="art-panel panel-left"><span className="panel-icon"><Scissors size={20} /></span><small>STUDIO NOTE / 01</small><strong>From first<br />sketch to<br /><em>finished form.</em></strong><span className="panel-rule" /><span className="panel-caption">Learn. Make. Grow.</span></div><div className="art-panel panel-right"><div className="fabric-swatches"><i /><i /><i /><i /></div><span className="panel-caption">DESIGN / 2026</span><strong>Made with<br />intention.</strong></div><div className="art-seal"><span>ATELIER</span><b>✳</b><span>ADDIS ABABA</span></div><div className="art-bottom"><span>01 — 03</span><div /><span>FASHION EDUCATION</span></div></div></section>
}

function RoleCards({ users, onChoose }: { users: User[]; onChoose: (role: UserRole, userId: string) => void }) {
  return <div className="role-grid" id="workspaces">{roles.map((item) => <WorkspaceCard key={item.role} role={item.role} initials={item.initials} description={item.description} Icon={item.icon} accounts={users.filter((user) => user.role === item.role && user.status === 'active')} onChoose={onChoose} />)}</div>
}

function WorkspaceCard({ role, initials, description, Icon, accounts, onChoose }: {
  role: UserRole
  initials: string
  description: string
  Icon: typeof ShieldCheck
  accounts: User[]
  onChoose: (role: UserRole, userId: string) => void
}) {
  const [selectedUserId, setSelectedUserId] = useState(accounts[0]?.id ?? '')
  return <article className="role-card"><div className="role-card-top"><span className="role-icon"><Icon size={19} /></span><span className="role-initials">{initials}</span></div><div className="role-card-copy"><h3>{roleLabel[role]}</h3><p>{description}</p></div>{accounts.length > 1 && <label className="role-account-select"><span>Demo account</span><select value={selectedUserId} onChange={(event) => setSelectedUserId(event.target.value)} aria-label={`Choose ${roleLabel[role]} account`}>{accounts.map((account) => <option key={account.id} value={account.id}>{account.name} - {account.email}</option>)}</select></label>}<button className="role-card-bottom" disabled={!selectedUserId} onClick={() => onChoose(role, selectedUserId)}><span>Open workspace</span><ArrowRight size={16} /></button></article>
}
