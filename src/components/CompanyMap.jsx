import { useState } from 'react';
import { Map as MapIcon, MapPin, Navigation } from 'lucide-react';
import { isOnline, upcomingWalkin } from './PostedJobDetail';

// Where to go for a company job: the walk-in venue while the walk-in is coming up, else the office address.
// Without an address it falls back to "company, city" so students can still search for it.
export function jobPlace(job) {
  const walkin = upcomingWalkin(job) && !isOnline(job) && job.walkinVenue;
  const address = (walkin ? job.walkinVenue : job.officeAddress || '').trim();
  if (!address) {
    if (job.mode === 'Remote') return null;
    return { title: 'Office location', text: `${job.company}, ${job.city}`, query: `${job.company}, ${job.city}`, exact: false };
  }
  const withCity = new RegExp(`\\b${job.city.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(address) ? address : `${address}, ${job.city}`;
  return { title: walkin ? 'Walk-in venue' : 'Office location', text: withCity, query: withCity, exact: true };
}

const q = (s) => encodeURIComponent(s);
export const directionsUrl = (place) => `https://www.google.com/maps/dir/?api=1&destination=${q(place)}`;
const embedUrl = (place) => `https://maps.google.com/maps?q=${q(place)}&z=15&output=embed`;

// The map loads only when the student asks for it, so Google gets nothing from students who don't.
export default function CompanyMap({ job }) {
  const [show, setShow] = useState(false);
  const place = jobPlace(job);
  if (!place) return null;
  return (
    <section className="cmap" aria-label={place.title}>
      <div className="cmap-head">
        <span className="cmap-ic"><MapPin size={20} /></span>
        <div>
          <p className="cmap-tag">{place.title}</p>
          <b>{place.text}</b>
          {!place.exact && <small>The company has not added its full address. The map shows a search for the company in {job.city}.</small>}
        </div>
      </div>
      {show && (
        <iframe className="cmap-frame" title={`Map: ${place.text}`} src={embedUrl(place.query)} loading="lazy" referrerPolicy="no-referrer" allowFullScreen />
      )}
      <div className="cmap-actions">
        <a className="btn" href={directionsUrl(place.query)} target="_blank" rel="noopener noreferrer"><Navigation size={17} />Directions and distance</a>
        <button type="button" className="btn ghost" aria-expanded={show} onClick={() => setShow(!show)}><MapIcon size={17} />{show ? 'Hide map' : 'Show map'}</button>
      </div>
      <small className="cmap-note">Directions open Google Maps with the distance in km and travel time from where you are.</small>
    </section>
  );
}
