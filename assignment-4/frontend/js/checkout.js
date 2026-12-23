// checkout.js - cart page (cart.html): shows the cart, changes quantities, removes items,
// shows the running total, validates the checkout form with regular expressions and then
// sends the order to the server (POST /api/orders - only for logged-in users).
// Uses cart.js and api.js.

const cartBody = document.getElementById('cart-body');
const cartContent = document.getElementById('cart-content');
const cartEmpty = document.getElementById('cart-empty');
const orderSuccess = document.getElementById('order-success');
const orderError = document.getElementById('order-error');
const loginNotice = document.getElementById('login-notice');

// ---------- cart table (re-rendered from the cart array every time it changes) ----------
function renderCart() {
  const isEmpty = cart.length === 0;
  cartEmpty.hidden = !isEmpty || !orderSuccess.hidden;
  cartContent.hidden = isEmpty;

  // map: turn each cart item into a table row
  cartBody.innerHTML = cart
    .map((item) => `
      <tr data-id="${item.id}">
        <td>
          <div class="d-flex align-items-center gap-3">
            <img class="cart-img" src="${item.image}" alt="${item.name}">
            <span class="fw-semibold small">${item.name}</span>
          </div>
        </td>
        <td class="small">${formatPrice(item.price)}</td>
        <td>
          <div class="input-group input-group-sm qty-group">
            <button class="btn btn-outline-dark" type="button" data-action="dec" aria-label="Decrease quantity">&minus;</button>
            <input type="number" class="form-control text-center" min="1" max="${MAX_QTY}" value="${item.qty}" aria-label="Quantity">
            <button class="btn btn-outline-dark" type="button" data-action="inc" aria-label="Increase quantity">+</button>
          </div>
        </td>
        <td class="text-end small fw-semibold">${formatPrice(item.price * item.qty)}</td>
        <td class="text-end"><button class="btn btn-sm" type="button" data-action="remove" aria-label="Remove ${item.name}"><i class="bi bi-trash"></i></button></td>
      </tr>`)
    .join('');

  document.getElementById('cart-count').textContent = getCount();   // reduce
  document.getElementById('cart-total').textContent = formatPrice(getTotal()); // reduce
}

// buttons inside the table (event delegation)
cartBody.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const id = button.closest('tr').dataset.id;
  const item = cart.find((i) => i.id === id);
  if (button.dataset.action === 'inc') changeQty(id, item.qty + 1);
  if (button.dataset.action === 'dec') changeQty(id, Math.max(1, item.qty - 1));
  if (button.dataset.action === 'remove') removeFromCart(id);
  renderCart();
});

// typing a quantity directly
cartBody.addEventListener('change', (event) => {
  if (!event.target.matches('input[type="number"]')) return;
  const id = event.target.closest('tr').dataset.id;
  changeQty(id, Math.max(1, parseInt(event.target.value, 10) || 1));
  renderCart();
});

// ---------- checkout form validation (regular expressions) ----------
const rules = {
  name: {
    pattern: /^[A-Za-z][A-Za-z .'-]{1,49}$/,                       // letters, spaces, . ' -  (2-50 chars)
  },
  email: {
    pattern: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/, // name@domain.tld
  },
  phone: {
    pattern: /^(?:\+92|0)3\d{2}-?\d{7}$/,                          // 03001234567, 0300-1234567, +923001234567
  },
  address: {
    pattern: /^[A-Za-z0-9\s,.#\/'-]{10,120}$/,                     // at least 10 chars
  },
};

const form = document.getElementById('checkout-form');
const placeButton = form.querySelector('button[type="submit"]');

// returns true if the field is valid, and shows/hides the red error
function validateField(field) {
  const valid = rules[field.name].pattern.test(field.value.trim());
  field.classList.toggle('is-invalid', !valid);
  field.classList.toggle('is-valid', valid);
  return valid;
}

const fields = Array.from(form.elements).filter((el) => el.name in rules);

fields.forEach((field) => {
  field.addEventListener('blur', () => { if (field.value !== '') validateField(field); });
  field.addEventListener('input', () => { if (field.classList.contains('is-invalid')) validateField(field); });
});

// ---------- login state ----------
function isLoggedIn() {
  return Boolean(getToken() && getUser());
}

// logged-in users get their name and email filled in
function prefillFromAccount() {
  const user = getUser();
  if (!isLoggedIn()) return;
  if (!form.elements.name.value) form.elements.name.value = user.name;
  if (!form.elements.email.value) form.elements.email.value = user.email;
}

function updateLoginNotice() {
  loginNotice.hidden = isLoggedIn();
}

function showOrderError(message) {
  orderError.textContent = message;
  orderError.hidden = false;
  orderError.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ---------- place the order ----------
form.addEventListener('submit', async (event) => {
  event.preventDefault();                                   // always stop the normal submit first
  if (cart.length === 0) return;
  orderError.hidden = true;

  const results = fields.map(validateField);               // validate every field so all errors show
  if (results.includes(false)) {
    fields[results.indexOf(false)].focus();                 // blocked: jump to the first bad field
    return;
  }

  // only logged-in users can order
  if (!isLoggedIn()) {
    updateLoginNotice();
    loginNotice.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const count = getCount();
  const values = {};
  fields.forEach((f) => { values[f.name] = f.value.trim(); });

  placeButton.disabled = true;
  placeButton.textContent = 'Placing order...';
  try {
    // the server only needs ids and quantities - it looks up the prices itself
    const order = await api('/orders', {
      method: 'POST',
      body: {
        items: cart.map((item) => ({ id: item.id, qty: item.qty })),
        customer: values,
      },
    });

    orderSuccess.textContent = `Thank you, ${values.name}! Your order #${order.id} of ${count} item${count === 1 ? '' : 's'} (${formatPrice(order.total)}) has been placed.`;
    orderSuccess.hidden = false;
    clearCart();
    form.reset();
    fields.forEach((f) => f.classList.remove('is-valid', 'is-invalid'));
    prefillFromAccount();
    renderCart();
  } catch (err) {
    if (err.status === 401) {
      clearAuth();                                          // token expired or invalid
      updateAuthUI();
      updateLoginNotice();
      showOrderError('Your login has expired. Please log in again to place your order.');
    } else {
      // 400 = the server rejected something; mark the fields it complained about
      Object.keys(err.details || {}).forEach((name) => {
        if (form.elements[name]) form.elements[name].classList.add('is-invalid');
      });
      showOrderError(err.message);
    }
  } finally {
    placeButton.disabled = false;
    placeButton.textContent = 'Place Order';
  }
});

prefillFromAccount();
updateLoginNotice();
renderCart();
