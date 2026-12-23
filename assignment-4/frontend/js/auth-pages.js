// auth-pages.js - the Login (login.html) and Register (register.html) forms.
// Checks the input in the browser first, then calls the API:
//   POST /api/auth/login      POST /api/auth/register
// On success the token is saved (api.js) and the user is sent on to the next page.
// Uses api.js.

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const form = loginForm || registerForm;
const formAlert = document.getElementById('form-alert');
const submitButton = form.querySelector('button[type="submit"]');
const submitLabel = submitButton.textContent;

// ?next=cart.html -> go there after logging in (only a plain page name is accepted)
const nextParam = new URLSearchParams(location.search).get('next');
const nextPage = /^[a-z0-9-]+\.html$/i.test(nextParam || '') ? nextParam : 'index.html';

// keep ?next= when switching between the Login and Register pages
const switchLink = document.getElementById('switch-link');
if (nextParam && nextPage !== 'index.html') switchLink.href += `?next=${encodeURIComponent(nextPage)}`;

// ---------- validation rules (same ideas as the server) ----------
const checks = {
  name: (v) => /^[A-Za-z][A-Za-z .'-]{1,49}$/.test(v.trim()),
  email: (v) => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v.trim()),
  password: (v) => (registerForm ? v.length >= 6 && v.length <= 72 : v.length > 0),
  confirm: (v) => v !== '' && v === form.elements.password.value,
};

const fields = Array.from(form.elements).filter((el) => el.name in checks);

function setInvalid(field, message) {
  field.classList.add('is-invalid');
  field.classList.remove('is-valid');
  if (message) field.parentElement.querySelector('.invalid-feedback').textContent = message;
}

function validateField(field) {
  const valid = checks[field.name](field.value);
  field.classList.toggle('is-invalid', !valid);
  field.classList.toggle('is-valid', valid);
  return valid;
}

fields.forEach((field) => {
  field.addEventListener('blur', () => { if (field.value !== '') validateField(field); });
  field.addEventListener('input', () => { if (field.classList.contains('is-invalid')) validateField(field); });
});

// ---------- submit ----------
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formAlert.hidden = true;

  const results = fields.map(validateField);
  if (results.includes(false)) {
    fields[results.indexOf(false)].focus();
    return;
  }

  const body = { email: form.elements.email.value.trim(), password: form.elements.password.value };
  if (registerForm) body.name = form.elements.name.value.trim();

  submitButton.disabled = true;
  submitButton.textContent = 'Please wait...';
  try {
    const data = await api(registerForm ? '/auth/register' : '/auth/login', { method: 'POST', body });
    saveAuth(data);                 // remember the token + user
    location.href = nextPage;
  } catch (err) {
    // show what the server answered (wrong password, email already used, ...)
    Object.keys(err.details || {}).forEach((name) => {
      if (form.elements[name]) setInvalid(form.elements[name], err.details[name]);
    });
    formAlert.textContent = err.message;
    formAlert.hidden = false;
    submitButton.disabled = false;
    submitButton.textContent = submitLabel;
  }
});
