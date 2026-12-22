import { useRef, useState } from 'react';
import { Camera, KeyRound, Save, Trash2 } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from '../components/Avatar.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';

// Shrinks a chosen image to a 256px JPEG data-URL so it stays small enough to store on the account.
function downsample(file, max = 256) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a readable image.')); };
    img.src = url;
  });
}

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name || '', phone: user.phone || '', avatar: user.avatar || '' });
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const fileRef = useRef(null);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(''); setOk('');
    try {
      const { data } = await api.put('/auth/profile', { name: form.name, phone: form.phone, avatar: form.avatar });
      setUser(data.user);
      setOk('Profile updated.');
    } catch (err) { setMsg(errMsg(err)); }
    finally { setBusy(false); }
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setMsg('Please choose an image file (JPG or PNG).'); return; }
    try { const dataUrl = await downsample(file); setForm((f) => ({ ...f, avatar: dataUrl })); setMsg(''); }
    catch (err) { setMsg(err.message); }
    finally { if (fileRef.current) fileRef.current.value = ''; }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setMsg(''); setOk('');
    if (pw.newPassword !== pw.confirm) { setMsg('New passwords do not match.'); return; }
    setBusy(true);
    try {
      await api.put('/auth/password', { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setOk('Password changed.');
    } catch (err) { setMsg(errMsg(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="container section narrow">
      <h1>Your profile</h1>
      <p className="muted">Update your name, photo and phone number, or change your password.</p>

      <ErrorMessage message={msg} />
      {ok && <div className="alert alert-ok" role="status">{ok}</div>}

      <form className="panel" onSubmit={save}>
        <h2>Name &amp; photo</h2>
        <div className="profile-edit">
          <Avatar user={{ ...user, avatar: form.avatar }} size={96} />
          <div className="profile-photo-actions">
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} hidden />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => fileRef.current?.click()}><Camera size={16} aria-hidden="true" /> Upload photo</button>
            {form.avatar && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setForm({ ...form, avatar: '' })}><Trash2 size={16} aria-hidden="true" /> Remove photo</button>}
            <p className="muted small">JPG or PNG. Uploaded photos are resized to a small square.</p>
          </div>
        </div>
        <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} maxLength={80} /></label>
        <label>Phone (optional)<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
        <label>Or paste an image URL<input value={form.avatar.startsWith('data:') ? '' : form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="https://…" /></label>
        <button className="btn btn-primary" disabled={busy}><Save size={16} aria-hidden="true" /> {busy ? 'Saving…' : 'Save profile'}</button>
      </form>

      <form className="panel" onSubmit={savePassword}>
        <h2><KeyRound size={18} aria-hidden="true" /> Change password</h2>
        <label>Current password<input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></label>
        <label>New password<input type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required minLength={8} /></label>
        <label>Confirm new password<input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required minLength={8} /></label>
        <button className="btn btn-primary" disabled={busy}>Update password</button>
      </form>
    </div>
  );
}
