import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, ChevronDown, Heart, History, LayoutDashboard, LogOut, QrCode, UserCog } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';

const ITEMS = [
  ['/my-bookings', 'My bookings', CalendarCheck],
  ['/my-bookings?tab=history', 'Booking history', History],
  ['/check-in', 'Check in', QrCode],
  ['/favorites', 'Favorites', Heart],
  ['/profile', 'Profile & photo', UserCog],
];

// Avatar button on the right of the navbar with the user's account menu.
export default function UserMenu({ onNavigate }) {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onEsc);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onEsc); };
  }, []);

  const go = (to) => { setOpen(false); onNavigate?.(); nav(to); };
  const doLogout = () => { setOpen(false); onNavigate?.(); logout(); nav('/'); };

  return (
    <div className="profile" ref={ref}>
      <button type="button" className="profile-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Avatar user={user} size={34} />
        <span className="profile-name">{user.name ? user.name.split(' ')[0] : 'Account'}</span>
        <ChevronDown size={15} className={`profile-caret${open ? ' up' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="profile-menu" role="menu" aria-label="Account">
          <div className="profile-head">
            <Avatar user={user} size={44} />
            <div className="profile-head-text">
              <strong>{user.name || 'Account'}</strong>
              <span className="muted small">{user.email}</span>
            </div>
          </div>
          <div className="profile-links">
            {ITEMS.map(([to, label, Icon]) => (
              <button key={to} type="button" role="menuitem" className="profile-item" onClick={() => go(to)}>
                <Icon size={17} aria-hidden="true" /><span>{label}</span>
              </button>
            ))}
            {isAdmin && (
              <button type="button" role="menuitem" className="profile-item" onClick={() => go('/admin')}>
                <LayoutDashboard size={17} aria-hidden="true" /><span>Admin dashboard</span>
              </button>
            )}
          </div>
          <button type="button" role="menuitem" className="profile-item profile-logout" onClick={doLogout}>
            <LogOut size={17} aria-hidden="true" /><span>Log out</span>
          </button>
        </div>
      )}
    </div>
  );
}
