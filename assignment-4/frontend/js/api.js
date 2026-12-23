// api.js - talks to the backend with fetch() and remembers who is logged in.
// Loaded on every page (after cart.js).

// Where is the API?
//  - Normal case: the Express server also serves this website, so the API is at the same address (/api).
//  - If you open the pages from VS Code Live Server (port 5500), Python (8000), etc. or straight from
//    a file, the API is on the Express server at http://localhost:3000. Change 3000 here if you
//    changed PORT in server/.env.
const API_BASE =
  location.protocol === 'file:' || ['5500', '5501', '5173', '8000', '8080'].includes(location.port)
    ? 'http://localhost:3000/api'
    : '/api';

// ---------- login token (saved in the browser so it survives page changes) ----------
const TOKEN_KEY = 'Cougar-token';
const USER_KEY = 'Cougar-user';

function storageGet(key) {
  try { return localStorage.getItem(key); } catch (err) { return null; }
}
function storageSet(key, value) {
  try { localStorage.setItem(key, value); } catch (err) { /* storage blocked */ }
}
function storageRemove(key) {
  try { localStorage.removeItem(key); } catch (err) { /* storage blocked */ }
}

const getToken = () => storageGet(TOKEN_KEY);

function getUser() {
  try { return JSON.parse(storageGet(USER_KEY)); } catch (err) { return null; }
}

// data = { token, user } as returned by /api/auth/login and /api/auth/register
function saveAuth(data) {
  storageSet(TOKEN_KEY, data.token);
  storageSet(USER_KEY, JSON.stringify(data.user));
}

function clearAuth() {
  storageRemove(TOKEN_KEY);
  storageRemove(USER_KEY);
}

// ---------- one function for every API call ----------
// api('/products')                                   -> GET
// api('/auth/login', { method: 'POST', body: {...} }) -> POST with JSON
// Returns the parsed JSON. On an error status it throws an Error whose
// .message is the server's message and .status is the HTTP status (0 = server unreachable).
async function api(path, options = {}) {
  const { method = 'GET', body } = options;
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkError) {
    const err = new Error('Cannot reach the server. Start it with "npm start" (in the server folder) and open http://localhost:3000');
    err.status = 0;
    throw err;
  }

  let data = null;
  try { data = await response.json(); } catch (parseError) { /* empty or non-JSON answer */ }

  if (!response.ok) {
    const err = new Error((data && data.error) || `Request failed (HTTP ${response.status})`);
    err.status = response.status;
    err.details = data && data.details;
    throw err;
  }
  return data;
}

// ---------- header icons: show Login, or the user's name + Logout ----------
function updateAuthUI() {
  const user = getUser();
  const loggedIn = Boolean(getToken() && user);

  document.querySelectorAll('.auth-login').forEach((el) => { el.hidden = loggedIn; });
  document.querySelectorAll('.auth-user').forEach((el) => {
    el.hidden = !loggedIn;
    if (loggedIn) {
      el.title = `Logged in as ${user.name}`;
      el.querySelector('.auth-name').textContent = user.name.split(' ')[0];
    }
  });
  document.querySelectorAll('.auth-logout').forEach((el) => { el.hidden = !loggedIn; });
}

document.querySelectorAll('.auth-user').forEach((el) => {
  el.addEventListener('click', (event) => event.preventDefault()); // just a label, not a link
});
document.querySelectorAll('.auth-logout').forEach((el) => {
  el.addEventListener('click', (event) => {
    event.preventDefault();
    clearAuth();
    location.href = 'index.html';
  });
});

updateAuthUI();
