import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Crown } from 'lucide-react';
import { FREE_APPLICATIONS, SUBSCRIPTION_DAYS, SUBSCRIPTION_PRICE, UPCOMING_DAYS } from '../config';
import Dialog from '../components/Dialog';
import { useAuth } from '../context/AuthContext';
import { payDemo } from '../lib/payment';

const Item = ({ children }) => <li><Check size={18} />{children}</li>;

export default function Subscription() {
  const { user, premium, freeLeft, activateSubscription, notify } = useAuth();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState('UPI');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const loc = useLocation();

  const pay = async () => {
    setBusy(true);
    setError('');
    try {
      const result = await payDemo(SUBSCRIPTION_PRICE, method);
      activateSubscription(result);
      notify('Subscription is active');
      setOpen(false);
      if (loc.state?.from) navigate(loc.state.from, { replace: true });
    } catch (e) { setError(e.message); }
    setBusy(false);
  };

  return (
    <>
    <div className="band"><div className="wrap narrow"><h1>Subscription</h1><p>Plans for direct applications</p></div></div>
    <div className="wrap narrow lift">
      <p className="note">This portal never charges for live jobs. You apply on the official listing. These plans are for direct applications through this portal.</p>
      <div className="plans">
        <div className="card plan">
          <h2>Free</h2>
          <p className="price">₹0</p>
          <ul>
            <Item>{FREE_APPLICATIONS} direct applications</Item>
            <Item>Search and save any job</Item>
            <Item>Today’s and next {UPCOMING_DAYS} days’ interviews</Item>
          </ul>
          {user && <p className="muted">{freeLeft} of {FREE_APPLICATIONS} left</p>}
        </div>
        <div className="card plan main-plan">
          <h2><Crown size={20} />Premium</h2>
          <p className="price">₹{SUBSCRIPTION_PRICE}<small> for {SUBSCRIPTION_DAYS} days</small></p>
          <ul>
            <Item>Unlimited direct applications</Item>
            <Item>Search and save any job</Item>
            <Item>Today’s and next {UPCOMING_DAYS} days’ interviews</Item>
          </ul>
          {premium
            ? <p className="active-plan"><Check size={18} />Active until {new Date(user.subscription.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            : <button type="button" className="btn block" onClick={() => (user ? setOpen(true) : navigate('/login', { state: { from: '/subscription' } }))}>Subscribe for ₹{SUBSCRIPTION_PRICE}</button>}
        </div>
      </div>

      {open && (
        <Dialog title={`Pay ₹${SUBSCRIPTION_PRICE}`} onClose={() => setOpen(false)}>
          <p className="demo-note">Demo payment. No real money is charged.</p>
          <div className="methods" role="radiogroup" aria-label="Payment method">
            {['UPI', 'Debit or credit card', 'Net banking'].map((m) => (
              <label key={m}><input type="radio" name="method" checked={method === m} onChange={() => setMethod(m)} />{m}</label>
            ))}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <button type="button" className="btn block" disabled={busy} onClick={pay}>{busy ? 'Processing…' : `Pay ₹${SUBSCRIPTION_PRICE}`}</button>
        </Dialog>
      )}
    </div>
    </>
  );
}
