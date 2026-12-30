import { AlertTriangle, Award, BadgeCheck, Check, Download, Eye, FileText, Printer, QrCode, Search, ShieldCheck, X } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../../app/providers/AuthProvider'
import { useDemoData } from '../../app/providers/DemoDataProvider'
import { appendSystemAudit, createRecordId, formatDate } from '../system-admin/systemAdminUtils'
import { certificateCanBeIssued, getCertificateForEnrollment, getEnrollmentFinance } from '../../services/fashionCenterService'
import type { Certificate, Enrollment } from '../../types/domain'

type CertificateDialog = { kind: 'preview'; certificate: Certificate } | { kind: 'revoke' | 'reissue'; certificate: Certificate } | { kind: 'start'; enrollment: Enrollment } | null

export default function CertificateManagementPage() {
  const { user: actor } = useAuth()
  const { data, updateData } = useDemoData()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [dialog, setDialog] = useState<CertificateDialog>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const completedEnrollments = data.enrollments.filter((enrollment) => enrollment.status === 'completed')
  const availableForReview = completedEnrollments.filter((enrollment) => !getCertificateForEnrollment(data, enrollment.id))
  const filtered = useMemo(() => [...data.certificates].filter((certificate) => {
    const student = data.users.find((item) => item.id === certificate.studentUserId)
    const enrollment = data.enrollments.find((item) => item.id === certificate.enrollmentId)
    const program = data.programs.find((item) => item.id === enrollment?.programId)
    const searchText = `${certificate.certificateNumber} ${student?.name ?? ''} ${student?.studentId ?? ''} ${program?.name ?? ''}`.toLowerCase()
    return searchText.includes(query.toLowerCase().trim()) && (statusFilter === 'all' || certificate.status === statusFilter)
  }).sort((a, b) => (b.issuedAt ?? '').localeCompare(a.issuedAt ?? '')), [data.certificates, data.enrollments, data.programs, data.users, query, statusFilter])

  function nextCertificateNumber() {
    const year = new Date().getFullYear()
    const numbers = data.certificates.map((item) => item.certificateNumber.match(new RegExp(`^CERT-${year}-(\\d+)$`))).filter(Boolean).map((match) => Number(match?.[1] ?? 0))
    return `CERT-${year}-${String(Math.max(0, ...numbers) + 1).padStart(4, '0')}`
  }

  function startReview(enrollment: Enrollment) {
    if (!actor) return
    if (getCertificateForEnrollment(data, enrollment.id)) { setNotice('A certificate record already exists for this completed enrollment.'); return }
    const number = nextCertificateNumber()
    const pending: Certificate = { id: createRecordId('certificate'), certificateNumber: number, studentUserId: enrollment.studentUserId, enrollmentId: enrollment.id, status: 'pending' }
    const student = data.users.find((item) => item.id === enrollment.studentUserId)
    const program = data.programs.find((item) => item.id === enrollment.programId)
    const next = { ...data, certificates: [...data.certificates, pending] }
    updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Started certificate review', `${student?.name ?? 'Student'} · ${program?.name ?? 'Program'}`) })
    setNotice(`Certificate review started for ${student?.name ?? 'student'} with number ${number}.`)
  }

  function approve(certificate: Certificate) {
    if (!actor) return
    const enrollment = data.enrollments.find((item) => item.id === certificate.enrollmentId)
    if (!enrollment || !certificateCanBeIssued(data, enrollment)) {
      setNotice('This record is not eligible for issuance. Check the training completion and institution fee policy.')
      return
    }
    const issuedAt = new Date().toISOString()
    const updated = { ...certificate, status: 'issued' as const, issuedAt }
    const next = { ...data, certificates: data.certificates.map((item) => item.id === certificate.id ? updated : item) }
    updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Approved and issued certificate', certificate.certificateNumber) })
    setNotice(`${certificate.certificateNumber} was issued. You can now download or print it.`)
  }

  function revoke(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!actor || !dialog || dialog.kind !== 'revoke') return
    const reason = String(new FormData(event.currentTarget).get('reason')).trim()
    if (reason.length < 4) { setError('Enter a reason for revoking this certificate.'); return }
    const certificate = dialog.certificate
    const updated = { ...certificate, status: 'revoked' as const, revokedAt: new Date().toISOString(), revocationReason: reason }
    const next = { ...data, certificates: data.certificates.map((item) => item.id === certificate.id ? updated : item) }
    updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Revoked certificate', `${certificate.certificateNumber} · ${reason}`) })
    setNotice(`${certificate.certificateNumber} was revoked. Its history remains available.`)
    setDialog(null)
    setError('')
  }

  function reissue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!actor || !dialog || dialog.kind !== 'reissue') return
    const correctionReason = String(new FormData(event.currentTarget).get('reason')).trim()
    if (correctionReason.length < 4) { setError('Describe the correction for this reissue.'); return }
    const old = dialog.certificate
    const enrollment = data.enrollments.find((item) => item.id === old.enrollmentId)
    if (!enrollment || enrollment.status !== 'completed') { setError('The training completion must be confirmed before reissue.'); return }
    const issueDate = new Date().toISOString()
    const oldCertificate = old.status === 'issued' ? { ...old, status: 'revoked' as const, revokedAt: issueDate, revocationReason: `Superseded by corrected certificate. ${correctionReason}` } : old
    const nextCertificate: Certificate = { id: createRecordId('certificate'), certificateNumber: nextCertificateNumber(), studentUserId: old.studentUserId, enrollmentId: old.enrollmentId, status: 'issued', issuedAt: issueDate, reissuedFromCertificateId: old.id }
    const next = { ...data, certificates: [...data.certificates.map((item) => item.id === old.id ? oldCertificate : item), nextCertificate] }
    updateData({ ...next, auditEvents: appendSystemAudit(next, actor, 'Reissued corrected certificate', `${old.certificateNumber} → ${nextCertificate.certificateNumber} · ${correctionReason}`) })
    setNotice(`Corrected certificate ${nextCertificate.certificateNumber} was issued. The previous record remains preserved.`)
    setDialog(null)
    setError('')
  }

  async function downloadPdf(certificate: Certificate) {
    const student = data.users.find((item) => item.id === certificate.studentUserId)
    const enrollment = data.enrollments.find((item) => item.id === certificate.enrollmentId)
    const program = data.programs.find((item) => item.id === enrollment?.programId)
    if (!student || !enrollment || !program || certificate.status !== 'issued') return
    const verificationUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateNumber)}`
    const [{ jsPDF }, { default: QRCode }] = await Promise.all([import('jspdf'), import('qrcode')])
    const qr = await QRCode.toDataURL(verificationUrl, { errorCorrectionLevel: 'M', margin: 1, width: 300 })
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
    doc.setFillColor(255, 250, 241)
    doc.rect(0, 0, 297, 210, 'F')
    doc.setDrawColor(212, 170, 123)
    doc.setLineWidth(1.1)
    doc.rect(9, 9, 279, 192)
    doc.setDrawColor(234, 211, 181)
    doc.setLineWidth(.3)
    doc.rect(13, 13, 271, 184)
    if (data.institution.logoDataUrl) await addDataImage(doc, data.institution.logoDataUrl, 20, 18, 24, 24)
    doc.setTextColor(23, 32, 51)
    doc.setFont('times', 'bold')
    doc.setFontSize(17)
    doc.text(data.institution.name, 148.5, 27, { align: 'center' })
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(228, 105, 11)
    doc.setFontSize(9)
    doc.text('CERTIFICATE OF COMPLETION', 148.5, 45, { align: 'center', charSpace: 2 })
    doc.setTextColor(113, 121, 133)
    doc.setFont('times', 'normal')
    doc.setFontSize(12)
    doc.text('This certificate is proudly presented to', 148.5, 60, { align: 'center' })
    doc.setTextColor(16, 27, 49)
    doc.setFont('times', 'bold')
    doc.setFontSize(28)
    doc.text(student.name, 148.5, 78, { align: 'center' })
    doc.setDrawColor(244, 119, 22)
    doc.setLineWidth(.6)
    doc.line(103, 84, 194, 84)
    doc.setTextColor(104, 113, 127)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(11)
    doc.text('for successful completion of the training program', 148.5, 96, { align: 'center' })
    doc.setTextColor(184, 86, 23)
    doc.setFont('times', 'bold')
    doc.setFontSize(20)
    doc.text(program.name, 148.5, 108, { align: 'center' })
    doc.setTextColor(114, 122, 134)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(`Training duration: ${program.durationMonths} months`, 148.5, 118, { align: 'center' })
    doc.setTextColor(49, 60, 78)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(8)
    doc.text(`Certificate number: ${certificate.certificateNumber}`, 148.5, 135, { align: 'center' })
    doc.setFont('helvetica', 'normal')
    doc.text(`Issued: ${formatDate(certificate.issuedAt ?? new Date().toISOString())}`, 148.5, 141, { align: 'center' })
    if (data.institution.signatureDataUrl) await addDataImage(doc, data.institution.signatureDataUrl, 104, 151, 38, 16)
    if (!data.institution.signatureDataUrl) {
      doc.setDrawColor(127, 135, 147)
      doc.line(102, 165, 145, 165)
    }
    doc.setTextColor(98, 107, 120)
    doc.setFontSize(7)
    doc.text('AUTHORIZED SIGNATURE', 123.5, 172, { align: 'center' })
    if (data.institution.sealDataUrl) await addDataImage(doc, data.institution.sealDataUrl, 160, 151, 24, 24)
    else {
      doc.setDrawColor(215, 142, 77)
      doc.circle(172, 163, 11)
      doc.setTextColor(198, 105, 36)
      doc.setFont('times', 'bold')
      doc.setFontSize(12)
      doc.text('A', 172, 167, { align: 'center' })
    }
    doc.addImage(qr, 'PNG', 248, 154, 24, 24)
    doc.setTextColor(104, 113, 127)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6)
    doc.text('SCAN TO VERIFY', 260, 181, { align: 'center' })
    doc.setTextColor(138, 144, 153)
    doc.setFontSize(7)
    doc.text(`${data.institution.address} · ${data.institution.website}`, 148.5, 191, { align: 'center' })
    doc.save(`${certificate.certificateNumber}.pdf`)
  }

  function openDialog(value: CertificateDialog) { setDialog(value); setError('') }
  const issuedCount = data.certificates.filter((item) => item.status === 'issued').length
  const pendingCount = data.certificates.filter((item) => item.status === 'pending').length
  const revokedCount = data.certificates.filter((item) => item.status === 'revoked').length
  return <>
    <div className="page-heading"><div><div className="eyebrow">FASHION CENTER</div><h1>Certificates</h1><p>Review completed training, issue credentials, and preserve certificate history.</p></div><span className="certificate-policy-chip"><ShieldCheck size={14} /> {data.institution.requireFullPaymentForCertificate ? 'Full payment required' : 'Payment independent'}</span></div>
    {notice && <div className="inline-notice"><span><Check size={14} /></span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></div>}
    <div className="user-stat-row"><div className="user-stat"><span className="user-stat-icon user-stat-tone-0"><Award size={16} /></span><span><small>Ready for review</small><strong>{availableForReview.length}</strong></span></div><div className="user-stat"><span className="user-stat-icon user-stat-tone-3"><BadgeCheck size={16} /></span><span><small>Issued</small><strong>{issuedCount}</strong></span></div><div className="user-stat"><span className="user-stat-icon user-stat-tone-1"><FileText size={16} /></span><span><small>Pending</small><strong>{pendingCount}</strong></span></div><div className="user-stat"><span className="user-stat-icon user-stat-tone-2"><AlertTriangle size={16} /></span><span><small>Revoked</small><strong>{revokedCount}</strong></span></div></div>
    <section className="surface-card certificate-eligibility-panel"><div className="surface-head"><div><h2>Completed students eligible for review</h2><p>Only admin-confirmed training completion can enter certificate review.</p></div><span className="eligibility-count">{availableForReview.length} eligible</span></div>{availableForReview.length ? <div className="eligible-grid">{availableForReview.map((enrollment) => { const student = data.users.find((item) => item.id === enrollment.studentUserId); const program = data.programs.find((item) => item.id === enrollment.programId); const finance = getEnrollmentFinance(data, enrollment.id); const canIssue = certificateCanBeIssued(data, enrollment); return <article className="eligible-card" key={enrollment.id}><span className="eligible-icon"><Award size={17} /></span><div className="eligible-person"><strong>{student?.name ?? 'Student'}</strong><small>{student?.studentId} · {program?.name}</small></div><div className="eligible-details"><span>Completed {formatDate(enrollment.completedAt ?? enrollment.expectedCompletionAt)}</span><span className={canIssue ? 'eligible-policy-pass' : 'eligible-policy-hold'}>{canIssue ? 'Eligible for approval' : `Balance ${new Intl.NumberFormat('en-ET').format(finance.outstandingEtb)} ETB`}</span></div><button className="button button-outline" onClick={() => openDialog({ kind: 'start', enrollment })}>Start review</button></article> })}</div> : <div className="eligible-empty"><Check size={17} /><span>All completed enrollments already have a certificate record.</span></div>}</section>
    <section className="surface-card certificate-list-panel"><div className="surface-head"><div><h2>Certificate records</h2><p>Issued records are retained; corrected reissues create a new certificate number.</p></div></div><div className="user-filters"><label className="user-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search certificate number, student, or program" /></label><label className="select-filter"><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter certificates"><option value="all">All statuses</option><option value="pending">Pending</option><option value="issued">Issued</option><option value="revoked">Revoked</option></select><span>⌄</span></label></div><div className="table-scroll"><table className="data-table certificate-table"><thead><tr><th>CERTIFICATE NUMBER</th><th>STUDENT</th><th>PROGRAM</th><th>ISSUE DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map((certificate) => { const student = data.users.find((item) => item.id === certificate.studentUserId); const enrollment = data.enrollments.find((item) => item.id === certificate.enrollmentId); const program = data.programs.find((item) => item.id === enrollment?.programId); const allowed = enrollment ? certificateCanBeIssued(data, enrollment) : false; return <tr key={certificate.id}><td><strong className="certificate-number-text">{certificate.certificateNumber}</strong>{certificate.reissuedFromCertificateId && <small className="table-secondary-text">Corrected reissue</small>}</td><td>{student?.name ?? 'Student'}</td><td>{program?.name ?? 'Program'}</td><td>{certificate.issuedAt ? formatDate(certificate.issuedAt) : 'Pending review'}</td><td><span className={`status-badge status-${certificate.status}`}><i /> {certificate.status}</span></td><td><div className="certificate-actions">{certificate.status === 'pending' ? <button className="small-text-action" disabled={!allowed} title={allowed ? 'Issue certificate' : 'Complete training and meet institution fee policy'} onClick={() => approve(certificate)}><Check size={13} /> Approve & issue</button> : <><button className="table-action" aria-label={`Preview ${certificate.certificateNumber}`} title="Preview certificate" onClick={() => openDialog({ kind: 'preview', certificate })}><Eye size={14} /></button>{certificate.status === 'issued' && <button className="table-action" aria-label={`Download ${certificate.certificateNumber}`} title="Download PDF" onClick={() => void downloadPdf(certificate)}><Download size={14} /></button>}<button className="small-text-action" onClick={() => openDialog({ kind: 'reissue', certificate })}>Reissue</button>{certificate.status === 'issued' && <button className="table-action action-deactivate" aria-label={`Revoke ${certificate.certificateNumber}`} title="Revoke certificate" onClick={() => openDialog({ kind: 'revoke', certificate })}><X size={14} /></button>}</>}</div></td></tr>})}</tbody></table>{filtered.length === 0 && <div className="users-empty"><Search size={20} /><strong>No certificates match.</strong><span>Try another search or status filter.</span></div>}</div></section>
    {dialog && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}><section className={`admin-modal ${dialog.kind === 'preview' ? 'certificate-preview-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="certificate-dialog-title"><div className="modal-head"><div><span className="eyebrow">CERTIFICATE WORKFLOW</span><h2 id="certificate-dialog-title">{dialog.kind === 'preview' ? 'Certificate preview' : dialog.kind === 'start' ? 'Start certificate review' : dialog.kind === 'revoke' ? 'Revoke certificate' : 'Issue corrected certificate'}</h2></div><button className="icon-button" onClick={() => setDialog(null)} aria-label="Close dialog"><X size={18} /></button></div>{dialog.kind === 'preview' ? <CertificatePreview certificate={dialog.certificate} onDownload={() => void downloadPdf(dialog.certificate)} /> : dialog.kind === 'start' ? <div className="account-form"><div className="completion-review-summary"><strong>{data.users.find((item) => item.id === dialog.enrollment.studentUserId)?.name}</strong><span>{data.programs.find((item) => item.id === dialog.enrollment.programId)?.name}</span><small>Training completion confirmed on {formatDate(dialog.enrollment.completedAt ?? '')}</small></div><div className="form-help"><Award size={14} /> Starting review reserves a unique certificate number. Issuance still requires a separate approval action.</div><div className="modal-actions"><button className="button button-outline" onClick={() => setDialog(null)}>Cancel</button><button className="button button-primary" onClick={() => { startReview(dialog.enrollment); setDialog(null) }}>Start review</button></div></div> : dialog.kind === 'revoke' ? <form className="account-form" onSubmit={revoke}><div className="completion-review-summary"><strong>{dialog.certificate.certificateNumber}</strong><span>{data.users.find((item) => item.id === dialog.certificate.studentUserId)?.name}</span></div><label>Reason for revocation<textarea name="reason" required minLength={4} maxLength={250} rows={3} placeholder="Enter the reason this certificate is being revoked" /></label>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(null)}>Cancel</button><button className="button button-primary" type="submit">Revoke certificate</button></div></form> : <form className="account-form" onSubmit={reissue}><div className="completion-review-summary"><strong>{dialog.certificate.certificateNumber}</strong><span>{data.users.find((item) => item.id === dialog.certificate.studentUserId)?.name}</span><small>A new issued certificate will be created, linked to this history, and use a new number.</small></div><label>Correction details<textarea name="reason" required minLength={4} maxLength={250} rows={3} placeholder="Describe the correction being applied" /></label>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-outline" onClick={() => setDialog(null)}>Cancel</button><button className="button button-primary" type="submit">Create corrected issue</button></div></form>}</section></div>}
  </>
}

async function addDataImage(doc: import('jspdf').jsPDF, dataUrl: string, x: number, y: number, width: number, height: number) {
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Image could not be loaded')); image.src = dataUrl })
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d')
    if (!context) return
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0)
    doc.addImage(canvas.toDataURL('image/jpeg', .92), 'JPEG', x, y, width, height, undefined, 'FAST')
  } catch { /* Skip unsupported image data and keep certificate readable. */ }
}

function CertificatePreview({ certificate, onDownload }: { certificate: Certificate; onDownload: () => void }) {
  const { data } = useDemoData()
  const student = data.users.find((item) => item.id === certificate.studentUserId)
  const enrollment = data.enrollments.find((item) => item.id === certificate.enrollmentId)
  const program = data.programs.find((item) => item.id === enrollment?.programId)
  const [qr, setQr] = useState('')
  const verificationUrl = `${window.location.origin}/verify/${encodeURIComponent(certificate.certificateNumber)}`
  useEffect(() => { void import('qrcode').then(({ default: QRCode }) => QRCode.toDataURL(verificationUrl, { margin: 1, width: 180 })).then(setQr) }, [verificationUrl])
  return <>{certificate.status !== 'issued' && <div className="preview-status-note"><AlertTriangle size={14} /> This record is {certificate.status}; it is not a valid issued credential.</div>}<div className={`certificate-preview-paper ${certificate.status !== 'issued' ? 'preview-not-issued' : ''}`}><div className="preview-border"><div className="preview-institution"><span className="preview-seal">{data.institution.logoDataUrl ? <img src={data.institution.logoDataUrl} alt="Institution logo" /> : <Award size={20} />}</span><strong>{data.institution.name}</strong><span>OFFICIAL TRAINING CREDENTIAL</span></div><div className="preview-rule" /><span className="preview-title">CERTIFICATE OF COMPLETION</span><p>This certificate is proudly presented to</p><h3>{student?.name ?? 'Student'}</h3><div className="preview-short-rule" /><span className="preview-copy">for successful completion of</span><strong className="preview-program">{program?.name ?? 'Training Program'}</strong><small>{program?.durationMonths ?? ''} months of professional training</small><div className="preview-footer"><div>{data.institution.signatureDataUrl ? <img src={data.institution.signatureDataUrl} alt="Authorized signature" /> : <i /> }<span>AUTHORIZED SIGNATURE</span></div><strong>{certificate.certificateNumber}</strong><div className="preview-qr">{qr && <img src={qr} alt="Certificate verification QR code" />}<span>SCAN TO VERIFY</span></div></div><div className="preview-date">Issued {certificate.issuedAt ? formatDate(certificate.issuedAt) : 'pending'}</div></div></div><div className="certificate-preview-actions"><span><QrCode size={14} /> QR opens a public verification URL.</span>{certificate.status === 'issued' && <button className="button button-primary" onClick={onDownload}><Download size={14} /> Download PDF</button>}<button className="button button-outline" onClick={() => window.print()}><Printer size={14} /> Print</button></div></>
}
