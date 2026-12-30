import { Camera, Check, KeyRound, LockKeyhole, Mail, Phone, Save, ShieldCheck, UserRound, X } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useAuth } from '../../app/providers/AuthProvider'
import { useDemoData } from '../../app/providers/DemoDataProvider'
import { compressImageFile } from '../../utils/imageCompression'
import { formatDate } from '../system-admin/systemAdminUtils'

export default function StudentProfilePage() {
  const { user } = useAuth()
  const { data, updateData } = useDemoData()
  const [notice, setNotice] = useState('')
  const [photo, setPhoto] = useState(user?.profileImageDataUrl)
  const [passwordNotice, setPasswordNotice] = useState('')
  if (!user) return null

  function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 3 * 1024 * 1024) {
      setNotice('Choose an image file no larger than 3 MB.')
      return
    }
    void compressImageFile(file, 800).then(setPhoto).catch(() => setNotice('This image could not be prepared. Try another file.'))
    event.target.value = ''
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user) return
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim().toLowerCase()
    const phone = String(form.get('phone')).trim()
    const duplicate = data.users.some((account) => account.role === 'student' && account.email.toLowerCase() === email && account.id !== user.id)
    if (duplicate) { setNotice('That email address is already connected to another student account.'); return }
    updateData({ ...data, users: data.users.map((account) => account.id === user.id ? { ...account, email, phone, profileImageDataUrl: photo } : account) })
    setNotice('Your permitted profile details were saved on this device.')
  }

  function passwordDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    event.currentTarget.reset()
    setPasswordNotice('This is a frontend demonstration. No password was stored or changed.')
  }

  return <>
    <div className="page-heading"><div><div className="eyebrow">STUDENT PORTAL</div><h1>My profile</h1><p>Review your account information and update permitted contact details.</p></div></div>
    <div className="student-profile-layout"><section className="surface-card student-profile-card"><div className="student-profile-head"><div className="student-photo-wrap">{photo ? <img src={photo} alt={`${user.name} profile`} /> : <span>{user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>}<label className="photo-edit-button" aria-label="Change profile photo"><Camera size={13} /><input type="file" accept="image/*" onChange={selectPhoto} /></label></div><div><span className="eyebrow">STUDENT PROFILE</span><h2>{user.name}</h2><span className="student-id-pill">{user.studentId ?? 'Student'}</span></div><span className={`status-badge ${user.status === 'active' ? 'status-active' : 'status-inactive'}`}><i /> {user.status}</span></div>{notice && <div className={`inline-notice ${notice.startsWith('That email') || notice.startsWith('Choose') || notice.startsWith('This image') ? 'notice-error' : ''}`}><span>{notice.startsWith('That email') || notice.startsWith('Choose') || notice.startsWith('This image') ? '!' : <Check size={14} />}</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={14} /></button></div>}<div className="student-profile-section-title"><div><h3>Contact details</h3><p>These changes do not update official certificate identity fields.</p></div></div><form className="student-profile-form" onSubmit={saveProfile}><label>Official student name<div className="field-with-icon"><UserRound size={15} /><input value={user.name} readOnly /></div><small>Ask your center admin to change the name used on training and certificate records.</small></label><label>Student ID<div className="field-with-icon"><ShieldCheck size={15} /><input value={user.studentId ?? 'Not assigned'} readOnly /></div><small>This center-assigned ID cannot be changed in the student portal.</small></label><label>Email address<div className="field-with-icon"><Mail size={15} /><input type="email" name="email" required defaultValue={user.email} /></div></label><label>Phone number<div className="field-with-icon"><Phone size={15} /><input name="phone" maxLength={40} defaultValue={user.phone ?? ''} placeholder="Add a contact number" /></div></label><div className="student-profile-meta"><span>Registered</span><strong>{formatDate(user.createdAt)}</strong></div><button className="button button-primary student-profile-save" type="submit"><Save size={14} /> Save profile</button></form></section><aside className="student-profile-side"><section className="surface-card student-privacy-card"><span className="student-privacy-icon"><LockKeyhole size={17} /></span><span className="eyebrow">RECORD PRIVACY</span><h2>Official details are reviewed by your center.</h2><p>Your student name and assigned ID are protected from direct edits here so they stay consistent with completion and certificate records.</p><div className="privacy-contact"><ShieldCheck size={14} /><span>For an official correction, contact your training center admin.</span></div></section><section className="surface-card student-password-card"><div className="password-card-heading"><span className="profile-side-icon key-icon"><KeyRound size={16} /></span><div><h2>Password demonstration</h2><p>Not connected to authentication</p></div></div>{passwordNotice && <div className="inline-notice password-notice"><span>i</span>{passwordNotice}<button onClick={() => setPasswordNotice('')} aria-label="Dismiss notification">×</button></div>}<form className="password-demo-form" onSubmit={passwordDemo}><label>Current password<input type="password" autoComplete="current-password" required minLength={4} /></label><label>New password<input type="password" autoComplete="new-password" required minLength={8} /></label><label>Confirm new password<input type="password" autoComplete="new-password" required minLength={8} /></label><div className="password-disclaimer"><KeyRound size={13} /><span>Values are not saved or sent anywhere.</span></div><button className="button button-outline" type="submit">Preview password change</button></form></section></aside></div>
  </>
}
