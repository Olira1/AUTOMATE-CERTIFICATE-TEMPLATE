import { Archive, BookOpen, Check, ChevronDown, Edit3, Plus, Search, UserPlus, X } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../../app/providers/AuthProvider'
import { useDemoData } from '../../app/providers/DemoDataProvider'
import { programFeeAssignment } from '../../services/fashionCenterService'
import { appendSystemAudit, createRecordId, formatDate } from '../system-admin/systemAdminUtils'
import type { Enrollment, TrainingProgram } from '../../types/domain'

type ProgramDialog = { kind: 'create' } | { kind: 'edit'; program: TrainingProgram } | { kind: 'enroll'; program?: TrainingProgram } | null
const money = new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', maximumFractionDigits: 0 })

export default function TrainingProgramsPage() {
  const { user: actor } = useAuth()
  const { data, updateData } = useDemoData()
  const [dialog, setDialog] = useState<ProgramDialog>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('active')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const programs = useMemo(() => data.programs.filter((program) => (statusFilter === 'all' || program.status === statusFilter) && `${program.name} ${program.description}`.toLowerCase().includes(search.toLowerCase().trim())).sort((a, b) => a.name.localeCompare(b.name)), [data.programs, search, statusFilter])

  function saveProgram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!actor || !dialog || dialog.kind === 'enroll') return
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name')).trim()
    const description = String(form.get('description')).trim()
    const durationMonths = Number(form.get('durationMonths'))
    const feeEtb = Number(form.get('feeEtb'))
    const duplicate = data.programs.some((program) => program.name.toLowerCase() === name.toLowerCase() && (dialog.kind === 'create' || program.id !== dialog.program.id))
    if (duplicate) { setError('A training program with this name already exists.'); return }
    if (!Number.isFinite(durationMonths) || durationMonths < 1 || !Number.isFinite(feeEtb) || feeEtb < 0) { setError('Enter a valid duration and training fee.'); return }
    if (dialog.kind === 'create') {
      const program: TrainingProgram = { id: createRecordId('program'), name, description, durationMonths, feeEtb, status: 'active', createdAt: new Date().toISOString() }
      const next = { ...data, programs: [...data.programs, program] }
      updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Created training program', name) })
      setNotice(`${name} was added to training programs.`)
    } else {
      const next = { ...data, programs: data.programs.map((program) => program.id === dialog.program.id ? { ...program, name, description, durationMonths, feeEtb } : program) }
      updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Updated training program', name) })
      setNotice(`${name} details were updated. Existing student fee assignments were preserved.`)
    }
    setDialog(null)
    setError('')
  }

  function setArchived(program: TrainingProgram) {
    if (!actor) return
    const status: TrainingProgram['status'] = program.status === 'active' ? 'archived' : 'active'
    const next = { ...data, programs: data.programs.map((item) => item.id === program.id ? { ...item, status } : item) }
    updateData({ ...next, auditEvents: appendSystemAudit(next, actor, status === 'archived' ? 'Archived training program' : 'Reactivated training program', program.name) })
    setNotice(`${program.name} was ${status === 'archived' ? 'archived' : 'reactivated'}.`)
  }

  function enrollStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!actor || !dialog || dialog.kind !== 'enroll') return
    const form = new FormData(event.currentTarget)
    const studentId = String(form.get('studentId'))
    const programId = dialog.program?.id ?? String(form.get('programId'))
    const program = data.programs.find((item) => item.id === programId && item.status === 'active')
    const student = data.users.find((item) => item.id === studentId && item.role === 'student' && item.status === 'active')
    if (!program || !student) { setError('Select an active student and active training program.'); return }
    const hasActiveDuplicate = data.enrollments.some((item) => item.studentUserId === studentId && item.programId === programId && item.status !== 'completed')
    if (hasActiveDuplicate) { setError('This student already has an active enrollment in that program.'); return }
    const start = new Date(`${String(form.get('startDate'))}T09:00:00`)
    const expected = new Date(start)
    expected.setMonth(expected.getMonth() + program.durationMonths)
    const enrollment: Enrollment = { id: createRecordId('enrollment'), studentUserId: student.id, programId: program.id, startedAt: start.toISOString(), expectedCompletionAt: expected.toISOString(), status: 'enrolled' }
    const next = { ...data, enrollments: [...data.enrollments, enrollment], feeAssignments: [...data.feeAssignments, programFeeAssignment(enrollment.id, program.feeEtb)] }
    updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Enrolled student in training program', `${student.name} · ${program.name}`) })
    setNotice(`${student.name} was enrolled in ${program.name}.`)
    setDialog(null)
    setError('')
  }

  const activeEnrollments = data.enrollments.filter((enrollment) => enrollment.status !== 'completed')
  return <>
    <div className="page-heading"><div><div className="eyebrow">FASHION CENTER</div><h1>Training programs</h1><p>Manage program details, fees, durations, and student enrollment.</p></div><div className="heading-actions"><button className="button button-outline" onClick={() => { setDialog({ kind: 'enroll' }); setError('') }}><UserPlus size={14} /> Enroll student</button><button className="button button-primary" onClick={() => { setDialog({ kind: 'create' }); setError('') }}><Plus size={15} /> New program</button></div></div>
    {notice && <div className="inline-notice"><span><Check size={14} /></span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></div>}
    <div className="user-stat-row"><div className="user-stat"><span className="user-stat-icon user-stat-tone-0"><BookOpen size={16} /></span><span><small>Total programs</small><strong>{data.programs.length}</strong></span></div><div className="user-stat"><span className="user-stat-icon user-stat-tone-3"><Check size={16} /></span><span><small>Active programs</small><strong>{data.programs.filter((item) => item.status === 'active').length}</strong></span></div><div className="user-stat"><span className="user-stat-icon user-stat-tone-1"><UserPlus size={16} /></span><span><small>Current enrollments</small><strong>{activeEnrollments.length}</strong></span></div><div className="user-stat"><span className="user-stat-icon user-stat-tone-2"><Archive size={16} /></span><span><small>Archived</small><strong>{data.programs.filter((item) => item.status === 'archived').length}</strong></span></div></div>
    <section className="surface-card users-panel"><div className="users-panel-head"><h2>Program catalog <span>{programs.length}</span></h2><p>Updating a program fee does not silently change an existing student assignment.</p></div><div className="user-filters"><label className="user-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search program name or description" /></label><label className="select-filter"><ChevronDown size={13} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter programs"><option value="active">Active programs</option><option value="archived">Archived programs</option><option value="all">All programs</option></select></label></div><div className="program-card-grid">{programs.map((program) => { const count = data.enrollments.filter((item) => item.programId === program.id && item.status !== 'completed').length; return <article className={`program-card ${program.status === 'archived' ? 'archived-program' : ''}`} key={program.id}><div className="program-card-top"><span className="program-card-icon"><BookOpen size={17} /></span><span className={`status-badge ${program.status === 'active' ? 'status-active' : 'status-inactive'}`}><i /> {program.status}</span></div><h3>{program.name}</h3><p>{program.description || 'No program description provided.'}</p><div className="program-card-facts"><span><strong>{program.durationMonths}</strong> months</span><span><strong>{money.format(program.feeEtb)}</strong> tuition</span><span><strong>{count}</strong> active learners</span></div><div className="program-card-foot"><small>Created {formatDate(program.createdAt)}</small><div><button className="table-action" onClick={() => { setDialog({ kind: 'edit', program }); setError('') }} aria-label={`Edit ${program.name}`} title="Edit program"><Edit3 size={14} /></button><button className="table-action" onClick={() => setArchived(program)} aria-label={`${program.status === 'active' ? 'Archive' : 'Reactivate'} ${program.name}`} title={program.status === 'active' ? 'Archive program' : 'Reactivate program'}><Archive size={14} /></button></div></div></article> })}{programs.length === 0 && <div className="users-empty program-empty"><Search size={20} /><strong>No programs match this filter.</strong><span>Try another search or status.</span></div>}</div></section>
    <section className="surface-card enrollment-table-card"><div className="surface-head"><div><h2>Current student enrollments</h2><p>Active program assignments and expected completion dates.</p></div></div><div className="table-scroll"><table className="data-table"><thead><tr><th>STUDENT</th><th>PROGRAM</th><th>STARTED</th><th>EXPECTED COMPLETION</th><th>STATUS</th></tr></thead><tbody>{activeEnrollments.slice().sort((a, b) => b.startedAt.localeCompare(a.startedAt)).map((enrollment) => <EnrollmentRow key={enrollment.id} enrollment={enrollment} />)}</tbody></table></div></section>
    {dialog && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="program-dialog-title"><div className="modal-head"><div><span className="eyebrow">TRAINING PROGRAM</span><h2 id="program-dialog-title">{dialog.kind === 'create' ? 'Create program' : dialog.kind === 'edit' ? 'Edit program' : 'Enroll a student'}</h2></div><button className="icon-button" onClick={() => setDialog(null)} aria-label="Close dialog"><X size={18} /></button></div>{dialog.kind === 'enroll' ? <form className="account-form" onSubmit={enrollStudent}><label>Student<select name="studentId" required defaultValue=""><option value="" disabled>Choose a student</option>{data.users.filter((item) => item.role === 'student' && item.status === 'active').map((student) => <option key={student.id} value={student.id}>{student.name} · {student.studentId}</option>)}</select></label>{dialog.program ? <div className="fixed-role"><BookOpen size={14} /> {dialog.program.name} · {money.format(dialog.program.feeEtb)}</div> : <label>Training program<select name="programId" required defaultValue=""><option value="" disabled>Choose an active program</option>{data.programs.filter((item) => item.status === 'active').map((program) => <option key={program.id} value={program.id}>{program.name} · {program.durationMonths} months</option>)}</select></label>}<label>Start date<input name="startDate" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} /></label>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(null)}>Cancel</button><button className="button button-primary" type="submit">Confirm enrollment</button></div></form> : <form className="account-form" onSubmit={saveProgram}><label>Program name<input name="name" required maxLength={110} defaultValue={dialog.kind === 'edit' ? dialog.program.name : ''} placeholder="e.g. Fashion Design" /></label><label>Description<textarea name="description" rows={3} maxLength={700} defaultValue={dialog.kind === 'edit' ? dialog.program.description : ''} placeholder="Describe the training program" /></label><div className="student-form-pair"><label>Duration in months<input name="durationMonths" type="number" min="1" max="60" required defaultValue={dialog.kind === 'edit' ? dialog.program.durationMonths : 6} /></label><label>Training fee · ETB<input name="feeEtb" type="number" min="0" step="50" required defaultValue={dialog.kind === 'edit' ? dialog.program.feeEtb : 12000} /></label></div><div className="form-help"><BookOpen size={14} /> Existing student fee assignments remain at their original amount when this fee changes.</div>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(null)}>Cancel</button><button className="button button-primary" type="submit">{dialog.kind === 'create' ? 'Create program' : 'Save changes'}</button></div></form>}</section></div>}
  </>
}

function EnrollmentRow({ enrollment }: { enrollment: Enrollment }) {
  const { data } = useDemoData()
  const student = data.users.find((item) => item.id === enrollment.studentUserId)
  const program = data.programs.find((item) => item.id === enrollment.programId)
  return <tr><td>{student?.name ?? 'Student record missing'}</td><td>{program?.name ?? 'Program record missing'}</td><td>{formatDate(enrollment.startedAt)}</td><td>{formatDate(enrollment.expectedCompletionAt)}</td><td><span className={`status-badge ${enrollment.status === 'in_progress' ? 'status-progress' : 'status-pending'}`}><i /> {enrollment.status.replace('_', ' ')}</span></td></tr>
}
