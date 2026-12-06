import { useNavigate } from 'react-router-dom';
import { Check, Crown } from 'lucide-react';
import { FREE_APPLICATIONS, SUBSCRIPTION_DAYS, SUBSCRIPTION_PRICE, UPCOMING_DAYS } from '../config';
import { useAuth } from '../context/AuthContext';

const Item = ({ children }) => <li><Check size={18} />{children}</li>;

export default function Subscription() {
  const { user, premium, freeLeft } = useAuth();
  const navigate = useNavigate();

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
          <h2><Crown size={20} color="#FFD700" fill="#FFD700" strokeWidth={2} />Premium</h2>
          <p className="price">₹{SUBSCRIPTION_PRICE}<small> for {SUBSCRIPTION_DAYS} days</small></p>
          <ul>
            <Item>Unlimited direct applications</Item>
            <Item>Search and save any job</Item>
            <Item>Today’s and next {UPCOMING_DAYS} days’ interviews</Item>
          </ul>
          {premium
            ? <p className="active-plan"><Check size={18} />Active until {new Date(user.subscription.endsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            : user
              ? <><button type="button" className="btn block" disabled>Subscribe for ₹{SUBSCRIPTION_PRICE}</button><p className="soon">Online payment is coming soon.</p></>
              : <button type="button" className="btn block" onClick={() => navigate('/login', { state: { from: '/subscription' } })}>Log in to subscribe</button>}
        </div>
      </div>


    </div>
    </>
  );
}
