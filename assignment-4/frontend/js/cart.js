// cart.js - the shopping cart. Loaded on every page.
// The cart is a plain array that lives in memory while a page is open.
// It is also saved to localStorage so it is still there after moving to another page.

const STORAGE_KEY = 'Cougar-cart';
const MAX_QTY = 99; // the server accepts 1 to 99 of each product

// each item: { id, name, image, price, qty }
let cart = [];
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (Array.isArray(saved)) cart = saved;
} catch (err) {
  cart = [];
}

const formatPrice = (n) => `Rs. ${n.toLocaleString('en-US')}`;

const saveCart = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (err) { /* storage blocked: cart still works in memory */ }
  updateBadge();
};

// total number of items (reduce)
const getCount = () => cart.reduce((sum, item) => sum + item.qty, 0);

// total price (reduce)
const getTotal = () => cart.reduce((sum, item) => sum + item.price * item.qty, 0);

// show the item count in the header bag icon
function updateBadge() {
  document.querySelectorAll('.cart-badge').forEach((badge) => {
    badge.textContent = getCount();
  });
}

function addToCart(product, qty = 1) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    cart = cart.map((item) => (item.id === product.id ? { ...item, qty: Math.min(MAX_QTY, item.qty + qty) } : item));
  } else {
    const { id, name, image, salePrice } = product;
    cart = [...cart, { id, name, image, price: salePrice, qty: Math.min(MAX_QTY, qty) }];
  }
  saveCart();
}

function changeQty(id, qty) {
  cart = cart.map((item) => (item.id === id ? { ...item, qty: Math.min(MAX_QTY, Math.max(1, qty)) } : item));
  saveCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
}

function clearCart() {
  cart = [];
  saveCart();
}

updateBadge();
