// checkout.js - cart page (cart.html): shows the cart, changes quantities, removes items,
// shows the running total, and validates the checkout form with regular expressions.
// Uses cart.js.

const cartBody = document.getElementById('cart-body');
const cartContent = document.getElementById('cart-content');
const cartEmpty = document.getElementById('cart-empty');
const orderSuccess = document.getElementById('order-success');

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
            <input type="number" class="form-control text-center" min="1" value="${item.qty}" aria-label="Quantity">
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

form.addEventListener('submit', (event) => {
  event.preventDefault();                                   // always stop the normal submit first
  if (cart.length === 0) return;

  const results = fields.map(validateField);               // validate every field so all errors show
  if (results.includes(false)) {
    fields[results.indexOf(false)].focus();                 // blocked: jump to the first bad field
    return;
  }

  // valid: "place" the order (there is no server) and empty the cart
  const count = getCount();
  const total = getTotal();
  orderSuccess.textContent = `Thank you, ${document.getElementById('name').value.trim()}! Your order of ${count} item${count === 1 ? '' : 's'} (${formatPrice(total)}) has been placed.`;
  orderSuccess.hidden = false;
  clearCart();
  form.reset();
  fields.forEach((f) => f.classList.remove('is-valid', 'is-invalid'));
  renderCart();
});

renderCart();
