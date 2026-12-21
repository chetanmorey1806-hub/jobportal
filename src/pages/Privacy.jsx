import { Link } from 'react-router-dom';
import { APP_NAME, SUPPORT_EMAIL } from '../config';

// Keep this page true: when the app starts to collect or share something new, change it here
// and in the Play Console "Data safety" form.
const UPDATED = '20 December 2026';

export default function Privacy() {
  const mail = <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;
  return (
    <>
      <div className="band"><div className="wrap narrow"><h1>Privacy Policy</h1><p>Last updated: {UPDATED}</p></div></div>
      <div className="wrap narrow lift legal">
        <article className="card pad">
          <p>This policy explains what {APP_NAME} (the website jobnexa24.com and the {APP_NAME} app) collects, why, and who sees it. We do not sell your data and we do not show ads.</p>

          <h2>What we collect</h2>
          <ul>
            <li><b>Student account:</b> name, email, mobile number, password, qualification, college, passing year, city, skills and resume. We store the password only in encrypted (hashed) form.</li>
            <li><b>Company account:</b> company name, contact person, email, mobile number, city, website and the jobs you post.</li>
            <li><b>What you do here:</b> applications and messages to companies, saved jobs, interview dates, practice progress, reviews, job reports and job alert choices.</li>
            <li><b>Device and login details:</b> date and time of registration, login and app opening, type and model of device, and browser. We do not collect your GPS location, contacts or photos.</li>
            <li><b>Notifications:</b> if you allow them, an address given by your browser that lets us send notifications to your device.</li>
          </ul>
          <p>You can look at jobs without an account. The resume builder saves your draft on your own device.</p>

          <h2>Why we use it</h2>
          <ul>
            <li>To create your account and send your applications to companies.</li>
            <li>To send job alerts, application updates, interview reminders and account emails.</li>
            <li>To help you by phone, email or WhatsApp.</li>
            <li>To check jobs, stop fake jobs and keep accounts safe.</li>
          </ul>

          <h2>Who sees it</h2>
          <ul>
            <li><b>Companies:</b> when you apply to a job posted on {APP_NAME}, that company sees your name, registration number, email, mobile number, education, city, skills, resume and message. Other companies do not.</li>
            <li><b>Our team:</b> to run the service and help you.</li>
            <li><b>Everyone:</b> only a review you write, with your first name, the first letter of your surname and your city.</li>
            <li><b>Service providers:</b> Supabase (database, login and resume storage), Vercel (website hosting), our email provider (such as Google Gmail) and the notification service of your browser (such as Google or Apple). They process data for us, and their servers may be outside India.</li>
            <li><b>The law:</b> if a court or government authority legally requires it.</li>
          </ul>
          <p>On a job page you can open the company's location in Google Maps. The map loads only when you tap Show map or Directions, and then Google receives your request under its own privacy policy. We do not share your location with companies.</p>
          <p>A company never learns who reported its job. Some jobs open on another website. That website has its own privacy policy, and we do not send your profile there.</p>

          <h2>How long we keep it</h2>
          <p>We keep your data while you have an account. Notifications are removed after about 90 days. When you delete your account, your data is deleted too, except what is listed on the <Link to="/delete-account">Delete account</Link> page.</p>

          <h2>Your choices</h2>
          <ul>
            <li>See and correct your details on your profile page.</li>
            <li>Turn phone notifications, job alerts and alert emails on or off on the Notifications page.</li>
            <li><Link to="/delete-account">Delete your account</Link> at any time.</li>
            <li>Take back your consent, ask for a copy of your data or make a complaint: write to {mail}.</li>
          </ul>

          <h2>Safety</h2>
          <p>Data travels over an encrypted connection (HTTPS). Resumes are private files that open only through short-lived links. No system is fully safe, so use a strong password and do not share it.</p>

          <h2>Under 18</h2>
          <p>If you are under 18, use {APP_NAME} only with the permission of your parent or guardian. A parent can ask us to delete a child’s account.</p>

          <h2>Changes and contact</h2>
          <p>If we change this policy, we update this page and the date at the top. For any question or complaint about your data, write to {mail}.</p>
        </article>
      </div>
    </>
  );
}
