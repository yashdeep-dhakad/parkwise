import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, MessageSquare, User } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useBooking } from '../context/BookingContext.jsx';
import BookingSummary from '../components/BookingSummary.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import EmptyState from '../components/EmptyState.jsx';

const BLANK = { name: '', email: '', phone: '', vehicleNumber: '', notes: '' };

// Public page: guests can review the price. Login is required only to continue to payment.
export default function BookingReview() {
  const { user, loading: authLoading } = useAuth();
  const { pending, clearPending } = useBooking();
  const nav = useNavigate();
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(!!pending);
  const [busy, setBusy] = useState(false);
  const [contact, setContact] = useState(BLANK);

  useEffect(() => {
    if (!pending) return;
    setLoading(true);
    api.post('/bookings/quote', { slotId: pending.slotId, vehicleType: pending.vehicleType, startTime: pending.startTime, endTime: pending.endTime })
      .then((r) => { setQuote(r.data); setError(''); })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [pending]);

  // Pre-fill the contact form from the account, without overwriting anything the user has typed.
  useEffect(() => {
    if (!user) return;
    setContact((c) => ({ ...c, name: c.name || user.name || '', email: c.email || user.email || '', phone: c.phone || user.phone || '' }));
  }, [user]);

  if (!pending) {
    return <div className="container section"><EmptyState title="No booking in progress" action={<Link className="btn btn-primary" to="/cities">Find parking</Link>}>Pick a parking slot first and it will appear here.</EmptyState></div>;
  }
  if (loading || authLoading) return <LoadingSpinner label="Preparing your booking…" />;

  const back = `/parking/${pending.parkingId}`;
  const set = (key) => (e) => setContact({ ...contact, [key]: e.target.value });

  const proceed = async () => {
    if (!contact.name.trim() || !contact.email.trim() || !contact.phone.trim()) {
      setError('Please enter your name, email and mobile number so we can send your confirmation.');
      return;
    }
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/bookings', {
        slotId: pending.slotId, vehicleType: pending.vehicleType, startTime: pending.startTime, endTime: pending.endTime,
        contactName: contact.name.trim(), contactEmail: contact.email.trim(), contactPhone: contact.phone.trim(),
        vehicleNumber: contact.vehicleNumber.trim(), notes: contact.notes.trim(),
      });
      nav(`/payment/${data.booking._id}`);
    } catch (e) { setError(errMsg(e)); }
    finally { setBusy(false); }
  };

  return (
    <div className="container section narrow">
      <h1>Review your booking</h1>
      <ErrorMessage message={error} />
      {quote && (
        <>
          <BookingSummary data={quote} />
          {!quote.available && (
            <div className="alert alert-error" role="alert">
              {quote.unavailableReason} <Link to={back}>Choose another slot</Link>
            </div>
          )}
          {user ? (
            <div className="panel contact-panel">
              <h3><User size={18} aria-hidden="true" /> Your details</h3>
              <p className="muted small">Your confirmation is sent to this email and mobile number.</p>
              <div className="form-grid">
                <label>Full name<input value={contact.name} onChange={set('name')} required maxLength={80} placeholder="Your name" /></label>
                <label><Mail size={14} aria-hidden="true" /> Email<input type="email" value={contact.email} onChange={set('email')} required maxLength={120} placeholder="you@example.com" /></label>
                <label><MessageSquare size={14} aria-hidden="true" /> Mobile number<input type="tel" value={contact.phone} onChange={set('phone')} required placeholder="+91 98765 43210" /></label>
                <label>Vehicle number (optional)<input value={contact.vehicleNumber} onChange={set('vehicleNumber')} maxLength={20} placeholder="KA 01 AB 1234" /></label>
              </div>
              <label>Notes for the operator (optional)<textarea value={contact.notes} onChange={set('notes')} maxLength={300} rows={2} placeholder="Anything they should know?" /></label>
            </div>
          ) : (
            quote.available && <div className="alert alert-info" role="note">Log in or create an account to continue. Your slot selection stays saved.</div>
          )}
          <div className="btn-row">
            <Link className="btn btn-ghost" to={back}>Change selection</Link>
            {user ? (
              <button className="btn btn-primary" disabled={!quote.available || busy} onClick={proceed}>{busy ? 'Reserving slot…' : 'Continue to payment'}</button>
            ) : (
              <button className="btn btn-primary" disabled={!quote.available} onClick={() => nav('/login', { state: { from: '/booking/review', message: 'Log in to continue to payment.' } })}>Log in to continue</button>
            )}
          </div>
          <p className="muted small">Your slot is held for a few minutes once you continue to payment. Unpaid holds are released automatically.</p>
        </>
      )}
      {!quote && error && <button className="btn btn-ghost" onClick={() => { clearPending(); nav('/cities'); }}>Start over</button>}
    </div>
  );
}
