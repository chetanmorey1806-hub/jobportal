// DEMO STORE: everything lives in this browser's localStorage.
// Accounts, limits and payments MUST move to a server before real use.
const DB_KEY = 'jobportal.db';
const SESSION_KEY = 'jobportal.session';

export function readDb() {
  try {
    const db = JSON.parse(localStorage.getItem(DB_KEY));
    if (db && Array.isArray(db.users)) return db;
  } catch { /* fall through to an empty database */ }
  return { users: [] };
}

export function writeDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    throw new Error('Browser storage is full or blocked. Try a smaller resume file.');
  }
}

export function getSession() {
  try { return localStorage.getItem(SESSION_KEY); } catch { return null; }
}

export function setSession(id) {
  if (id) localStorage.setItem(SESSION_KEY, id);
  else localStorage.removeItem(SESSION_KEY);
}

// Not cryptographic. It only avoids keeping readable passwords in the demo store.
export function demoHash(text, salt) {
  let h = 5381;
  for (const c of `${salt}:${text}`) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(16);
}
