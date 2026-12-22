import { useMemo } from 'react';

const COLORS = ['#14b47e', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4', '#ef4444'];

export function initialsOf(user) {
  const name = (user?.name || '').trim();
  if (!name) return (user?.email || '?').charAt(0).toUpperCase();
  const parts = name.split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase();
}

export function colorOf(user) {
  const s = user?.email || user?.name || '';
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return COLORS[h % COLORS.length];
}

// Shows the user's photo, or their initials on a colored circle when there is none.
export default function Avatar({ user, size = 36, className = '' }) {
  const initials = useMemo(() => initialsOf(user), [user]);
  const color = useMemo(() => colorOf(user), [user]);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  if (user?.avatar) return <img className={`avatar ${className}`} src={user.avatar} alt="" style={style} />;
  return <span className={`avatar avatar-initials ${className}`} style={{ ...style, background: color }} aria-hidden="true">{initials}</span>;
}
